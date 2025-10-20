const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

jest.setTimeout(90000);
let driver;

beforeAll(async () => {
  const options = new chrome.Options();
  options.addArguments("--headless=new", "--no-sandbox", "--disable-dev-shm-usage");
  driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();
});

afterAll(async () => {
  if (driver) await driver.quit();
});

const baseUrl = "https://fitinnature.me";

async function waitForNav() {
  await driver.wait(until.elementLocated(By.css("nav")), 15000);
  await driver.wait(until.elementIsVisible(await driver.findElement(By.css("nav"))), 5000);
}

describe("FitInNature Acceptance Suite", () => {
  // 1
  test("Home page loads and displays navigation", async () => {
    await driver.get(baseUrl);
    await waitForNav();

    const nav = await driver.findElement(By.css("nav"));
    expect(await nav.isDisplayed()).toBe(true);
  });

  // 2
  test("About page loads and shows team section", async () => {
    await driver.get(`${baseUrl}/about`);
    await waitForNav();

    await driver.wait(until.elementLocated(By.xpath("//h2[contains(., 'Meet the Team')]")), 10000);
    const teamHeader = await driver.findElement(By.xpath("//h2[contains(., 'Meet the Team')]"));
    expect(await teamHeader.isDisplayed()).toBe(true);
  });

  // 3
  test("Green Spaces page loads and shows cards", async () => {
    await driver.get(`${baseUrl}/models/green_spaces`);
    await waitForNav();

    await driver.wait(until.elementLocated(By.xpath("//h1[contains(., 'Green Spaces')]")), 10000);
    const cards = await driver.wait(until.elementsLocated(By.css(".card")), 10000);
    expect(cards.length).toBeGreaterThan(0);
  });

  // 4
  test("Visitor Centers page loads and shows cards", async () => {
    await driver.get(`${baseUrl}/models/visitor_centers`);
    await waitForNav();

    await driver.wait(until.elementLocated(By.xpath("//h1[contains(., 'Visitor Centers')]")), 10000);
    const cards = await driver.wait(until.elementsLocated(By.css(".card")), 10000);
    expect(cards.length).toBeGreaterThan(0);
  });

  // 5
  test("Events page loads and shows event cards", async () => {
    await driver.get(`${baseUrl}/models/activities_events`);
    await waitForNav();

    await driver.wait(until.elementLocated(By.xpath("//h1[contains(., 'Activities')]")), 10000);
    const cards = await driver.wait(until.elementsLocated(By.css(".card")), 10000);
    expect(cards.length).toBeGreaterThan(0);
  });

  // 6
  test("Green Spaces sort dropdown works", async () => {
    await driver.get(`${baseUrl}/models/green_spaces`);
    await waitForNav();

    const sortSelect = await driver.wait(until.elementLocated(By.id("sortBy")), 10000);
    await sortSelect.click();
    await sortSelect.findElement(By.css('option[value="name z-a"]')).click();

    const value = await sortSelect.getAttribute("value");
    expect(value).toBe("name z-a");
  });

  // 7
  test("Visitor Centers pagination buttons appear and are clickable", async () => {
    await driver.get(`${baseUrl}/models/visitor_centers`);
    await waitForNav();

    const nextBtn = await driver.findElement(By.xpath("//button[contains(., 'Next')]"));
    expect(await nextBtn.isDisplayed()).toBe(true);
    await nextBtn.click();

    // URL should change
    const url = await driver.getCurrentUrl();
    expect(url).toMatch(/page=/i);
  });

  // 8
  test("Each nav link redirects correctly", async () => {
    await driver.get(baseUrl);
    await waitForNav();

    const links = await driver.findElements(By.css("nav a"));
    for (const link of links) {
      const href = await link.getAttribute("href");
      expect(href).toContain("fitinnature.me");
    }
  });

  // 9
  test("Green Space instance page loads when clicking a park card", async () => {
    await driver.get(`${baseUrl}/models/green_spaces`);
    await waitForNav();

    const firstLink = await driver.wait(until.elementLocated(By.css(".card-footer a")), 10000);
    const parkName = await firstLink.getText();
    await firstLink.click();

    await driver.wait(until.urlContains("/models/green_spaces/instances/"), 10000);
    const header = await driver.wait(until.elementLocated(By.css("h1")), 10000);
    const text = await header.getText();
    expect(text).not.toBe("");
  });

  // 10
  test("Visitor Center instance page loads when clicking View button", async () => {
    await driver.get(`${baseUrl}/models/visitor_centers`);
    await waitForNav();

    const firstButton = await driver.wait(until.elementLocated(By.css(".card-footer a")), 10000);
    await firstButton.click();

    await driver.wait(until.urlContains("/models/visitor_centers/instances/"), 10000);
    const title = await driver.findElement(By.css("h1"));
    expect(await title.isDisplayed()).toBe(true);
  });

  // 11
  test("Event instance page loads when clicking View button", async () => {
    await driver.get(`${baseUrl}/models/activities_events`);
    await waitForNav();

    const firstButton = await driver.wait(until.elementLocated(By.css(".card-footer a")), 10000);
    await firstButton.click();

    await driver.wait(until.urlContains("/models/activities_events/instances/"), 10000);
    const title = await driver.findElement(By.css("h1"));
    expect(await title.isDisplayed()).toBe(true);
  });

  // 12
  test("Footer renders on all main pages", async () => {
    const paths = [
      "/",
      "/about",
      "/models/green_spaces",
      "/models/visitor_centers",
      "/models/activities_events",
    ];

    for (const path of paths) {
      await driver.get(`${baseUrl}${path}`);
      await waitForNav();

      const footer = await driver.wait(until.elementLocated(By.css("footer")), 10000);
      expect(await footer.isDisplayed()).toBe(true);
    }
  });
});
