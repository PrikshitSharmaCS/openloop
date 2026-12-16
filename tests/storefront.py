"""Start the storefront first, then run with Python Playwright and Chromium."""
import os
import shutil
from playwright.sync_api import expect, sync_playwright

BASE = os.getenv("BASE_URL", "http://localhost:3000").rstrip("/")
COLLECTIONS = ["Shop all", "Men", "Women", "Accessories"]


def check_mobile_menu(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    page.set_default_timeout(8000)
    page.goto(BASE + "/", wait_until="networkidle")
    header = page.locator("header")
    toggle = header.get_by_role("button", name="Menu", exact=True)
    search = header.get_by_role("button", name="Search", exact=True)
    menu = header.locator("#store-menu")

    toggle.tap()
    expect(toggle).to_have_attribute("aria-expanded", "true")
    expect(menu.get_by_role("link")).to_have_text(COLLECTIONS + ["My account"])
    expect(menu.get_by_role("button", name="Search")).to_have_count(0)
    expect(menu.get_by_role("link", name="Shop all")).to_be_focused()
    page.keyboard.press("Escape")
    expect(toggle).to_be_focused()
    expect(menu).to_be_hidden()

    toggle.tap()
    search.tap()
    expect(menu).to_be_hidden()
    expect(header.get_by_role("searchbox")).to_be_focused()
    toggle.tap()
    expect(header.get_by_role("searchbox")).to_have_count(0)
    page.set_viewport_size({"width": 844, "height": 390})
    expect(menu.get_by_role("link", name="My account")).to_be_in_viewport()
    page.set_viewport_size({"width": 1280, "height": 800})
    expect(toggle).to_have_count(0)
    expect(menu.get_by_role("link")).to_have_text(COLLECTIONS)
    expect(header.locator(".menuToggle")).to_have_attribute("aria-expanded", "false")
    page.set_viewport_size({"width": 390, "height": 844})
    expect(menu).to_be_hidden()
    toggle.tap()
    menu.get_by_role("link", name="My account").tap()
    expect(page).to_have_url(BASE + "/account")
    expect(menu).to_be_hidden()
    page.close()


def check_search_motion(browser):
    """A returning shopper can type as soon as the sliding search field has focus."""
    page = browser.new_page(viewport={"width": 844, "height": 390}, reduced_motion="no-preference")
    page.set_default_timeout(8000)
    page.goto(BASE + "/", wait_until="networkidle")
    panel = page.locator("#store-search")
    panel.evaluate("""el => {
        window.slides = [];
        el.addEventListener("transitionend", event => {
            if (event.target === el && event.propertyName === "transform")
                window.slides.push(el.inert ? "closed" : "open");
        });
    }""")
    button = page.get_by_role("button", name="Search", exact=True)
    field = page.get_by_role("searchbox")
    for i in range(2):
        button.click()
        expect(field).to_be_focused()
        field.fill("linen")
        page.wait_for_function("i => window.slides[2 * i] === 'open'", arg=i)
        expect(panel.locator(".searchHits a")).to_have_count(2)
        field.press("Escape")
        page.wait_for_function("i => window.slides[2 * i + 1] === 'closed'", arg=i)
        expect(panel).to_be_hidden()
        expect(button).to_be_focused()
    page.close()


def check_rail_stops(page):
    """Every arrow press must reach the adjacent snap point, including at fractional widths."""
    track = page.locator(".track")
    forward = page.get_by_role("button", name="Next products", exact=True)
    back = page.get_by_role("button", name="Previous products", exact=True)
    for width in (541, 568, 592, 695, 722, 724):
        page.set_viewport_size({"width": width, "height": 820})
        track.scroll_into_view_if_needed()
        stops = track.evaluate("""el => {
            const origin = el.firstElementChild.getBoundingClientRect().left;
            const end = el.scrollWidth - el.clientWidth;
            return [...new Set(Array.from(el.children, card =>
                Math.min(end, Math.round(card.getBoundingClientRect().left - origin))))];
        }""")
        expect(back).to_be_disabled()
        for control, targets in [(forward, stops[1:]), (back, stops[-2::-1])]:
            for target in targets:
                control.click()
                page.wait_for_function(
                    "x => Math.abs(document.querySelector('.track').scrollLeft - x) <= 1",
                    arg=target,
                )
            expect(control).to_be_disabled()


def exercise(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    header = page.locator("header")
    drawer = page.get_by_role("dialog")

    def button(name, root=page):
        return root.get_by_role("button", name=name, exact=True)

    def link(name, root=page):
        return root.get_by_role("link", name=name, exact=True)

    def check(path):
        expect(page).to_have_url(BASE + path)
        expect(header).to_have_count(1)
        logo = header.locator(".brand").bounding_box()
        assert abs(logo["x"] + logo["width"] / 2 - width / 2) <= 1, path
        nav = header.locator(".categories")
        if width < 768:
            expect(button("Menu", header)).to_have_attribute("aria-expanded", "false")
            expect(nav).to_be_hidden()
        else:
            expect(button("Menu", header)).to_have_count(0)
            expect(nav.get_by_role("link")).to_have_text(COLLECTIONS)
            categories = nav.bounding_box()
            assert categories["y"] >= logo["y"] + logo["height"] - 1, path
            assert abs(categories["x"] + categories["width"] / 2 - width / 2) <= 1, path
        expect(header.get_by_role("link", name="Home", exact=True)).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), path

    def search():
        before = page.url
        button("Search", header).click()
        field = header.get_by_role("searchbox")
        expect(field).to_be_focused()
        expect(header.locator(".searchBar")).to_be_visible()
        expect(button("Search", header)).to_have_attribute("aria-expanded", "true")
        gutter = header.locator(".bar").evaluate("el => parseFloat(getComputedStyle(el).paddingLeft)")
        assert abs(field.bounding_box()["x"] - gutter) <= 1
        assert field.bounding_box()["y"] >= header.bounding_box()["height"]
        field.fill("no-such-piece")
        expect(header.get_by_role("status")).to_contain_text("No matches")
        field.fill("sage")
        expect(header.locator(".searchHits a")).to_have_count(1)
        expect(header.locator(".searchHits")).to_contain_text("Linen Shirt")
        assert abs(header.locator(".searchHits a").bounding_box()["x"] - gutter) <= 1
        field.press("ArrowDown")
        expect(header.locator(".searchHits a")).to_be_focused()
        page.keyboard.press("Escape")
        expect(field).to_have_count(0)
        expect(button("Search", header)).to_be_focused()
        expect(button("Search", header)).to_have_attribute("aria-expanded", "false")
        button("Search", header).click()
        expect(field).to_have_value("")
        button("Close search", header).click()
        expect(header.locator("#store-search")).to_be_hidden()
        assert page.url == before

    page.goto(BASE + "/", wait_until="networkidle")
    check("/")
    search()
    expect(page.locator(".campaign.current")).to_be_visible()
    page.wait_for_function("document.querySelector('.current').naturalWidth > 0")
    button("Next look").click()
    expect(page.locator(".quote")).to_contain_text("Find your")
    button("Previous look").click()
    expect(page.locator(".quote")).to_contain_text("Wear what")
    assert page.locator("#edit").bounding_box()["y"] < height
    link("Scroll to the edit").click()
    track = page.locator(".track")
    expect(track).to_be_in_viewport()
    assert header.bounding_box()["y"] == 0
    assert track.evaluate("""el => Array.from(el.children).some(card => {
        const r = card.getBoundingClientRect();
        return r.left < innerWidth - 10 && r.right > innerWidth + 10;
    })""")
    button("Next products").click()
    page.wait_for_function("document.querySelector('.track').scrollLeft > 0")
    button("Previous products").click()
    page.wait_for_function("document.querySelector('.track').scrollLeft < 1")
    track.focus()
    track.press("ArrowRight")
    page.wait_for_function("document.querySelector('.track').scrollLeft > 0")
    track.press("ArrowLeft")
    page.wait_for_function("document.querySelector('.track').scrollLeft < 1")

    button("Quick add Leather Bomber").click()
    expect(drawer).to_be_visible()
    drawer.locator(".buy .solid").click()
    expect(drawer.get_by_role("alert")).to_be_visible()
    drawer.get_by_role("radio", name="S", exact=True).check()
    button("Increase quantity", drawer).click()
    drawer.locator(".buy .solid").click()
    expect(drawer).to_contain_text("2 items")
    drawer.locator(".variant select").select_option("M")
    button("Remove Leather Bomber", drawer).click()
    button("Undo", drawer).click()
    expect(drawer).to_contain_text("2 items")
    button("Remove Leather Bomber", drawer).click()
    page.keyboard.press("Escape")
    expect(drawer).to_have_count(0)

    link("Explore collection").click()
    check("/collection")
    expect(page.locator("article")).to_have_count(6)
    if width < 768:
        button("Menu", header).click()
        expect(header.locator(".categories").get_by_role("link")).to_have_text(COLLECTIONS + ["My account"])
    link("Women", header).click()
    check("/collection/women")
    expect(page.locator("article")).to_have_count(3)
    button("Grid view").click()
    button("Save Leather Bomber").click()
    link("Wishlist", header).click()
    check("/wishlist")
    page.locator(".cardLink").first.click()
    check("/product/leather")
    zoom = button("Zoom product photo")
    zoom.focus()
    zoom.press("Enter")
    expect(zoom).to_have_attribute("aria-pressed", "true")
    zoom.press("Escape")
    expect(zoom).to_have_attribute("aria-pressed", "false")
    button("Size guide").click()
    expect(page.locator(".guide")).to_contain_text("centimetres")
    button("Size guide").click()
    page.get_by_role("radio", name="M", exact=True).check()
    page.locator(".purchase .buy .solid").click()
    link("View bag", drawer).click()
    check("/bag")
    button("Increase quantity").click()
    expect(page.locator("aside")).to_contain_text("2 items")
    page.reload()
    expect(page.locator("aside")).to_contain_text("2 items")
    button("Decrease quantity").click()
    link("Checkout").click()
    check("/checkout")
    page.get_by_role("button", name="Review order").click()
    assert page.locator("input:invalid").count() > 0
    address = dict(name="Test Customer", email="test@example.com", phone="9000000000",
                   address="Example Street", city="Mumbai", state="Maharashtra", pin="400001")
    for name, value in address.items():
        page.fill('input[name="' + name + '"]', value)
    page.get_by_label("Shipping", exact=True).select_option("199")
    page.get_by_label("Promo code").fill("OPEN10")
    expect(page.locator("aside")).to_contain_text("8,290")
    search()
    expect(page.locator('input[name="name"]')).to_have_value("Test Customer")
    page.get_by_role("button", name="Review order").click()
    button("Edit details").click()
    expect(page.locator('input[name="city"]')).to_have_value("Mumbai")
    expect(page.get_by_label("Shipping", exact=True)).to_have_value("199")
    page.get_by_role("button", name="Review order").click()
    button("Place demo order").click()
    link("View orders").click()
    check("/orders")
    button("Simulate shipment").click()
    button("Simulate delivery").click()
    page.get_by_label("Return reason").select_option("Fit")
    button("Return entire order").click()
    page.reload()
    expect(page.get_by_text("Return requested", exact=True)).to_be_visible()
    link("OPENLOOP", header).click()
    check("/")
    if width == 1280:
        check_rail_stops(page)
    assert not errors, errors
    print(width, "passed")
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        check_mobile_menu(browser)
        check_search_motion(browser)
        for viewport in [(1280, 800), (375, 812), (320, 640)]:
            exercise(browser, *viewport)
        browser.close()
