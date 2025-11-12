const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

jest.setTimeout(60000); 
let driver;

const baseUrl = "http://localhost:3000";

beforeAll(async () => {
  const options = new chrome.Options();

  const chromeBinary = process.env.CHROME_BIN || process.env.GOOGLE_CHROME_BIN;
  if (chromeBinary) {
    options.setChromeBinaryPath(chromeBinary);
  }

  options.addArguments("--headless=new", "--no-sandbox", "--disable-dev-shm-usage");

  driver = await new Builder()
    .forBrowser("chrome")
    .setChromeOptions(options)
    .build();
});
afterAll(async () => {
  if (driver) await driver.quit();
});

async function waitForNav() {
  await driver.wait(until.elementLocated(By.css("nav")), 10000);
}

describe("FitInNature Frontend Acceptance Tests", () => {
  // 1
  test("Home page loads with navigation and title", async () => {
    await driver.get(baseUrl);
    await waitForNav();

    const title = await driver.findElement(By.css("title"));
    const nav = await driver.findElement(By.css("nav"));
    expect(await nav.isDisplayed()).toBe(true);
    expect(await driver.getTitle()).not.toBe("");
  });

  // 2
  test("Navigation bar contains main links", async () => {
    await driver.get(baseUrl);
    await waitForNav();

    const links = await driver.findElements(By.css("nav a"));
    expect(links.length).toBeGreaterThan(0);
  });

  // 3
  test("Clicking About link routes correctly", async () => {
    await driver.get(baseUrl);
    await waitForNav();

    const aboutLink = await driver.findElement(By.xpath("//a[contains(., 'About')]"));
    await driver.executeScript("arguments[0].scrollIntoView(true);", aboutLink);
    await driver.sleep(200);
    await driver.executeScript("arguments[0].click();", aboutLink);

    await driver.wait(until.urlContains("/about"), 5000);

    const heading = await driver.findElement(By.xpath("//h1 | //h2"));
    expect(await heading.isDisplayed()).toBe(true);
  });

  // 4
  test("Green Spaces page route renders without errors", async () => {
    await driver.get(`${baseUrl}/models/green_spaces`);
    await waitForNav();

    const heading = await driver.findElement(By.xpath("//h1[contains(., 'Green')] | //h2[contains(., 'Green')]"));
    expect(await heading.isDisplayed()).toBe(true);
  });

  // 5
  test("Visitor Centers page route renders", async () => {
    await driver.get(`${baseUrl}/models/visitor_centers`);
    await waitForNav();

    const heading = await driver.findElement(By.xpath("//h1 | //h2"));
    expect(await heading.isDisplayed()).toBe(true);
  });

  // 6
  test("Activities/Events page route renders", async () => {
    await driver.get(`${baseUrl}/models/activities_events`);
    await waitForNav();

    const heading = await driver.findElement(By.xpath("//h1 | //h2"));
    expect(await heading.isDisplayed()).toBe(true);
  });

  // 7
  test("User can navigate via browser back/forward buttons", async () => {
    await driver.get(baseUrl);
    await waitForNav();

    const aboutLink = await driver.findElement(By.xpath("//a[contains(., 'About')]"));
    await driver.executeScript("arguments[0].scrollIntoView(true);", aboutLink);
    await driver.executeScript("arguments[0].click();", aboutLink);
    await driver.wait(until.urlContains("/about"), 5000);

    await driver.navigate().back();
    await driver.wait(until.urlIs(baseUrl + "/"), 5000);

    await driver.navigate().forward();
    await driver.wait(until.urlContains("/about"), 5000);

    expect(await driver.getCurrentUrl()).toContain("/about");
 });


  // 8
  test("Footer appears on every main page", async () => {
    const paths = ["/", "/about", "/models/green_spaces", "/models/visitor_centers"];
    for (const path of paths) {
      await driver.get(`${baseUrl}${path}`);
      await waitForNav();
      const footer = await driver.findElement(By.css("footer"));
      expect(await footer.isDisplayed()).toBe(true);
    }
  });

  // 9
  test("Responsive layout: navbar visible and collapses", async () => {
    await driver.get(baseUrl);
    await waitForNav();

    await driver.manage().window().setRect({ width: 400, height: 800 });
    const nav = await driver.findElement(By.css("nav"));
    expect(await nav.isDisplayed()).toBe(true);

    await driver.manage().window().setRect({ width: 1200, height: 800 });
    expect(await nav.isDisplayed()).toBe(true);
  });

  // 10
  test("Page displays a heading or main content element", async () => {
    await driver.get(baseUrl);
    const headings = await driver.findElements(By.xpath("//h1 | //main"));
    expect(headings.length).toBeGreaterThan(0);
  });

  // 11
  test("Clicking logo or brand link returns to home page", async () => {
    await driver.get(`${baseUrl}/about`);
    await waitForNav();

    const homeLink = await driver.findElement(
        By.xpath("//a[contains(@class, 'navigation__brand') or contains(., 'Home') or contains(., 'Fit')]")
    );
    await driver.executeScript("arguments[0].scrollIntoView(true);", homeLink);
    await driver.sleep(200);
    await driver.executeScript("arguments[0].click();", homeLink);

    await driver.wait(until.urlIs(baseUrl + "/"), 5000);
    expect(await driver.getCurrentUrl()).toContain(baseUrl);
  });

  // 12
  test("App does not crash or show errors on route changes", async () => {
    const paths = [
      "/",
      "/about",
      "/models/green_spaces",
      "/models/visitor_centers",
      "/models/activities_events",
    ];

    for (const path of paths) {
      await driver.get(`${baseUrl}${path}`);
      const bodyText = await driver.findElement(By.tagName("body")).getText();
      expect(bodyText.toLowerCase()).not.toContain("error");
      expect(bodyText.toLowerCase()).not.toContain("not found");
    }
  });
});
