"""Run with Python Playwright and Chromium against npm start."""
from playwright.sync_api import sync_playwright
import os
import shutil

base = os.getenv("BASE_URL", "http://localhost:3000")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    for width, height in [(1280, 800), (375, 812)]:
        page = browser.new_page(viewport={"width":width, "height":height}, reduced_motion="reduce")
        page.set_default_timeout(4000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        def click(text):
            page.get_by_text(text, exact=True).first.click()
        def check(path):
            page.wait_for_url(base + path)
            page.locator(".wrap h1").wait_for()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), path
        page.goto(base, wait_until="networkidle")
        click("Explore collection")
        check("/collection")
        page.locator("article").first.wait_for()
        assert page.locator("article").count() == 6
        click("Women")
        assert page.locator("article").count() == 3
        page.get_by_label("Save Leather Bomber").click()
        page.locator('nav a[href="/wishlist"]').click()
        check("/wishlist")
        click("Leather Bomber")
        check("/product/leather")
        click("M")
        click("Add to bag")
        check("/bag")
        page.get_by_label("Increase quantity").click()
        page.get_by_text("2 items").wait_for()
        page.reload()
        page.get_by_text("2 items").wait_for()
        page.get_by_label("Decrease quantity").click()
        click("Checkout")
        check("/checkout")
        click("Review order")
        assert page.locator("input:invalid").count() > 0
        for name,value in dict(name="Test Customer",email="test@example.com",phone="9000000000",address="Example Street",city="Mumbai",state="Maharashtra",pin="400001").items():
            page.fill('input[name="'+name+'"]',value)
        page.get_by_label("Shipping",exact=True).select_option("199")
        page.get_by_label("Promo code").fill("OPEN10")
        assert "8,290" in page.locator("aside").inner_text()
        click("Review order")
        click("Place demo order")
        click("View orders")
        check("/orders")
        click("Simulate shipment")
        click("Simulate delivery")
        page.get_by_label("Return reason").select_option("Fit")
        click("Return entire order")
        page.reload()
        page.get_by_text("Return requested").wait_for()
        page.get_by_role("button",name="Menu").click()
        page.locator("dialog").get_by_text("Search").click()
        check("/search")
        page.get_by_label("Search products").fill("sage")
        assert page.locator("article").count() == 1
        assert not errors,errors
        print(width, "passed")
        page.close()
    browser.close()
