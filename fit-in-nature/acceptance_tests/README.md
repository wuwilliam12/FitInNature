# Acceptance Tests for FitInNature

These acceptance tests use Selenium WebDriver to automate browser testing of the FitInNature application.

## Tests Coverage

1. Navigation Bar Presence
   - Verifies all navigation links are present
   - Checks navigation bar visibility

2. Green Spaces Page Loading
   - Verifies page loads successfully
   - Checks for presence of green space cards

3. Green Spaces Filtering
   - Tests cost filter functionality
   - Verifies filter updates content

4. Events Page Loading and Sorting
   - Checks events page loads
   - Tests sorting functionality

5. Visitor Centers Page Loading
   - Verifies visitor centers page loads
   - Checks for presence of center cards

6. Pagination Controls
   - Tests pagination controls presence
   - Verifies pagination functionality

7. Green Space Detail View
   - Tests navigation to detail view
   - Verifies content display

8. Event Detail View
   - Checks event detail page navigation
   - Verifies event information display

9. Weather Display
   - Tests weather information presence
   - Verifies weather data display

10. About Page Content
    - Checks about page navigation
    - Verifies content presence

11. Search Functionality
    - Tests search interface
    - Verifies sorting options

12. Footer Presence
    - Checks footer visibility
    - Verifies footer links

## Running the Tests

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start your React application:
   ```bash
   npm start
   ```

3. In a separate terminal, run the tests:
   ```bash
   npm run acceptance-test
   ```

## Requirements

- Node.js
- Chrome browser
- ChromeDriver (installed via npm)
- Running React application on localhost:3000

## Notes

- Tests run in headless mode by default
- Timeout is set to 30 seconds
- Tests expect the application to be running on localhost:3000