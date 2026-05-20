 
# Safora QA Assignment - Cypress Tests

## Setup
npm install

## Run tests (headless)
npx cypress run --spec "cypress/e2e/contact_us.cy.js"

## Run tests (interactive)
npx cypress open

## Results
- 7 passed / 1 failed (TC-CU-001)
- TC-CU-001 failed: success message not displayed after form submission (potential bug)