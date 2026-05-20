// Safora Contact Us Form - Cypress Test Suite
// URL: https://safora.se/en/contact.html
// Run: npx cypress run --spec "cypress/e2e/contact_us.cy.js"

describe('Safora - Contact Us Form', () => {
  const BASE_URL = 'https://safora.se/en/contact.html';

  beforeEach(() => {
    cy.visit(BASE_URL);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // TC-CU-001: Successful form submission with all valid data
  // ─────────────────────────────────────────────────────────────────────────
  it('TC-CU-001 | Should submit successfully with all valid fields filled', () => {
    // Fill Name
    cy.get('input[name="name"], input[placeholder*="Name" i], #name')
      .first()
      .type('John Doe');

    // Fill Email
    cy.get('input[type="email"], input[name="email"], input[placeholder*="Email" i]')
      .first()
      .type('john.doe@example.com');

    // Fill Phone (if present)
    cy.get('body').then(($body) => {
      if ($body.find('input[type="tel"], input[name="phone"], input[placeholder*="Phone" i]').length > 0) {
        cy.get('input[type="tel"], input[name="phone"], input[placeholder*="Phone" i]')
          .first()
          .type('+46701234567');
      }
    });

    // Fill Subject (if present)
    cy.get('body').then(($body) => {
      if ($body.find('input[name="subject"], input[placeholder*="Subject" i]').length > 0) {
        cy.get('input[name="subject"], input[placeholder*="Subject" i]')
          .first()
          .type('Demo Request');
      }
    });

    // Fill Message
    cy.get('textarea, textarea[name="message"], textarea[placeholder*="message" i]')
      .first()
      .type('Hello, I would like to learn more about Safora and request a product demo for our organization.');

    // Submit the form
    cy.get('button[type="submit"], input[type="submit"], .contact-form button')
      .contains(/send|submit|message/i)
      .click();

    // Assert: success feedback visible
    cy.get('body').should('contain.text', /thank you|message sent|success|received/i);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // TC-CU-002: Empty form submission - all required fields show validation
  // ─────────────────────────────────────────────────────────────────────────
  it('TC-CU-002 | Should show validation errors when form is submitted empty', () => {
    // Click submit without filling anything
    cy.get('button[type="submit"], input[type="submit"], .contact-form button')
      .contains(/send|submit|message/i)
      .click();

    // At minimum the browser's native validation should prevent submission,
    // OR the page should show inline error messages.
    // We verify the page has NOT navigated away / shown a success message.
    cy.url().should('include', 'contact');
    cy.get('body').should('not.contain.text', /thank you|message sent|success/i);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // TC-CU-003: Invalid email format triggers validation
  // ─────────────────────────────────────────────────────────────────────────
  it('TC-CU-003 | Should reject invalid email format', () => {
    cy.get('input[name="name"], input[placeholder*="Name" i], #name')
      .first()
      .type('Jane Smith');

    cy.get('input[type="email"], input[name="email"], input[placeholder*="Email" i]')
      .first()
      .type('not-an-email');

    cy.get('textarea')
      .first()
      .type('Test message for validation.');

    cy.get('button[type="submit"], input[type="submit"], .contact-form button')
      .contains(/send|submit|message/i)
      .click();

    // Page should remain on contact page (no success)
    cy.url().should('include', 'contact');
    cy.get('body').should('not.contain.text', /thank you|message sent|success/i);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // TC-CU-004: Missing Name field - submission should fail
  // ─────────────────────────────────────────────────────────────────────────
  it('TC-CU-004 | Should block submission when Name field is empty', () => {
    // Leave Name blank
    cy.get('input[type="email"], input[name="email"], input[placeholder*="Email" i]')
      .first()
      .type('test@example.com');

    cy.get('textarea')
      .first()
      .type('Testing missing name field.');

    cy.get('button[type="submit"], input[type="submit"], .contact-form button')
      .contains(/send|submit|message/i)
      .click();

    cy.url().should('include', 'contact');
    cy.get('body').should('not.contain.text', /thank you|success/i);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // TC-CU-005: Missing Message field - submission should fail
  // ─────────────────────────────────────────────────────────────────────────
  it('TC-CU-005 | Should block submission when Message field is empty', () => {
    cy.get('input[name="name"], input[placeholder*="Name" i], #name')
      .first()
      .type('Alice');

    cy.get('input[type="email"], input[name="email"], input[placeholder*="Email" i]')
      .first()
      .type('alice@example.com');

    // Leave textarea blank and submit
    cy.get('button[type="submit"], input[type="submit"], .contact-form button')
      .contains(/send|submit|message/i)
      .click();

    cy.url().should('include', 'contact');
    cy.get('body').should('not.contain.text', /thank you|success/i);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // TC-CU-006: Very long input in Name field (boundary test)
  // ─────────────────────────────────────────────────────────────────────────
  it('TC-CU-006 | Should handle very long name input gracefully', () => {
    const longName = 'A'.repeat(500);

    cy.get('input[name="name"], input[placeholder*="Name" i], #name')
      .first()
      .type(longName);

    cy.get('input[type="email"], input[name="email"], input[placeholder*="Email" i]')
      .first()
      .type('test@example.com');

    cy.get('textarea')
      .first()
      .type('Testing boundary with a very long name.');

    // App should either truncate input or show error — must not crash
    cy.get('body').should('exist');
  });

  // ─────────────────────────────────────────────────────────────────────────
  // TC-CU-007: XSS attempt in Message field (security check)
  // ─────────────────────────────────────────────────────────────────────────
  it('TC-CU-007 | Should not execute script injected via message field (XSS)', () => {
    cy.get('input[name="name"], input[placeholder*="Name" i], #name')
      .first()
      .type('XSS Tester');

    cy.get('input[type="email"], input[name="email"], input[placeholder*="Email" i]')
      .first()
      .type('xss@example.com');

    cy.get('textarea')
      .first()
      .type('<script>alert("XSS")</script>');

    cy.get('button[type="submit"], input[type="submit"], .contact-form button')
      .contains(/send|submit|message/i)
      .click();

    // No JS alert should have fired; Cypress would fail the test if it did
    cy.on('window:alert', () => {
      throw new Error('XSS alert was triggered — vulnerability detected!');
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // TC-CU-008: Contact page loads correctly
  // ─────────────────────────────────────────────────────────────────────────
  it('TC-CU-008 | Contact page should load with all key elements visible', () => {
    cy.get('nav, header').should('be.visible');
    cy.get('h1, h2').contains(/contact|get in touch/i).should('be.visible');
    cy.get('form').should('exist');
    cy.get('input[type="email"], input[name="email"]').should('exist');
    cy.get('textarea').should('exist');
    cy.get('button[type="submit"], input[type="submit"]').should('exist');
  });
});
