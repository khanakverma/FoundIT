# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: comprehensive.spec.ts >> FoundIT Comprehensive Test Suite >> 11: Register page has correct heading
- Location: tests/comprehensive.spec.ts:65:3

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('h1')
Expected pattern: /Join FoundIT/i
Received string:  "Create Account"
Timeout: 5000ms

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for locator('h1')
    8 × locator resolved to <h1 class="text-3xl font-black text-slate-900 tracking-tight">Create Account</h1>
      - unexpected value "Create Account"

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - region "Notifications alt+T"
  - complementary [ref=e4]:
    - generic [ref=e5]:
      - link "FoundIT" [ref=e7] [cursor=pointer]:
        - /url: /
        - img [ref=e9]
        - generic [ref=e12]: FoundIT
      - navigation [ref=e13]:
        - paragraph [ref=e15]: Main Menu
        - link "Home" [ref=e16] [cursor=pointer]:
          - /url: /
          - img [ref=e17]
          - generic [ref=e20]: Home
        - link "Search Items" [ref=e21] [cursor=pointer]:
          - /url: /search
          - img [ref=e22]
          - generic [ref=e25]: Search Items
        - link "Report Item" [ref=e26] [cursor=pointer]:
          - /url: /report
          - img [ref=e27]
          - generic [ref=e29]: Report Item
        - link "My Dashboard" [ref=e30] [cursor=pointer]:
          - /url: /dashboard
          - img [ref=e31]
          - generic [ref=e36]: My Dashboard
      - button "Sign In" [ref=e38]:
        - img [ref=e39]
        - text: Sign In
  - generic [ref=e42]:
    - banner [ref=e43]:
      - generic [ref=e44]:
        - button [ref=e45]:
          - img [ref=e46]
        - heading "FoundIT" [level=2] [ref=e48]
      - generic [ref=e51]:
        - generic [ref=e52]:
          - paragraph [ref=e53]: Guest User
          - paragraph [ref=e54]: Not Signed In
        - img [ref=e56]
    - main [ref=e59]:
      - generic [ref=e63]:
        - generic [ref=e66]:
          - img [ref=e68]
          - heading "Create Account" [level=1] [ref=e71]
          - paragraph [ref=e72]: Join the FoundIT Campus Community
        - generic [ref=e73]:
          - generic [ref=e74]:
            - generic [ref=e75]: Full Name
            - generic [ref=e76]:
              - img [ref=e78]
              - textbox "John Doe" [ref=e81]
          - generic [ref=e82]:
            - generic [ref=e83]: Email Address
            - generic [ref=e84]:
              - img [ref=e86]
              - textbox "student@vit.edu" [ref=e89]
          - generic [ref=e90]:
            - generic [ref=e91]:
              - generic [ref=e92]: Password
              - generic [ref=e93]:
                - img [ref=e95]
                - textbox "••••••••" [ref=e98]
            - generic [ref=e99]:
              - generic [ref=e100]: 8+ Chars
              - generic [ref=e101]: Uppercase
              - generic [ref=e102]: Number
              - generic [ref=e103]: Special
          - generic [ref=e104]:
            - generic [ref=e105]: Confirm Password
            - generic [ref=e106]:
              - img [ref=e108]
              - textbox "••••••••" [ref=e111]
          - button "Create Account" [ref=e112]:
            - text: Create Account
            - img [ref=e113]
        - paragraph [ref=e116]:
          - text: Already have an account?
          - link "Sign in here" [ref=e117] [cursor=pointer]:
            - /url: /login
  - button [ref=e118]:
    - img [ref=e119]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('FoundIT Comprehensive Test Suite', () => {
  4   |   
  5   |   test.beforeEach(async ({ page }) => {
  6   |     await page.goto('/');
  7   |   });
  8   | 
  9   |   // --- Home Page Tests ---
  10  |   test('01: Home page title is correct', async ({ page }) => {
  11  |     await expect(page).toHaveTitle(/FoundIT/);
  12  |   });
  13  | 
  14  |   test('02: Welcome header is visible', async ({ page }) => {
  15  |     const header = page.locator('#welcome-header');
  16  |     await expect(header).toBeVisible();
  17  |     await expect(header).toContainText(/Lost it\? FoundIT\./);
  18  |   });
  19  | 
  20  |   test('03: Hero buttons are present and have correct text', async ({ page }) => {
  21  |     const reportBtn = page.getByRole('button', { name: /Report an Item/i });
  22  |     const searchBtn = page.getByRole('button', { name: /Search Database/i });
  23  |     await expect(reportBtn).toBeVisible();
  24  |     await expect(searchBtn).toBeVisible();
  25  |   });
  26  | 
  27  |   test('04: Stats cards are visible', async ({ page }) => {
  28  |     const statsLabels = ['Items Reported', 'Successfully Returned', 'Active Users', 'Pending Claims'];
  29  |     for (const label of statsLabels) {
  30  |       await expect(page.getByText(label)).toBeVisible();
  31  |     }
  32  |   });
  33  | 
  34  |   test('05: Recently Reported section header exists', async ({ page }) => {
  35  |     await expect(page.getByText('Recently Reported')).toBeVisible();
  36  |   });
  37  | 
  38  |   // --- Navigation Tests ---
  39  |   test('06: Sidebar Home link works', async ({ page }) => {
  40  |     await page.click('nav >> text=Home');
  41  |     await expect(page).toHaveURL('/');
  42  |   });
  43  | 
  44  |   test('07: Sidebar Search Items link works', async ({ page }) => {
  45  |     await page.click('nav >> text=Search Items');
  46  |     await expect(page).toHaveURL('/search');
  47  |   });
  48  | 
  49  |   test('08: Sidebar Report Item link works', async ({ page }) => {
  50  |     await page.click('nav >> text=Report Item');
  51  |     await expect(page).toHaveURL('/report');
  52  |   });
  53  | 
  54  |   test('09: Sidebar My Dashboard link works', async ({ page }) => {
  55  |     await page.click('nav >> text=My Dashboard');
  56  |     await expect(page).toHaveURL('/dashboard');
  57  |   });
  58  | 
  59  |   // --- Auth Page Tests ---
  60  |   test('10: Login page has correct heading', async ({ page }) => {
  61  |     await page.goto('/login');
  62  |     await expect(page.locator('h1')).toContainText(/Sign in to FoundIT/i);
  63  |   });
  64  | 
  65  |   test('11: Register page has correct heading', async ({ page }) => {
  66  |     await page.goto('/register');
> 67  |     await expect(page.locator('h1')).toContainText(/Join FoundIT/i);
      |                                      ^ Error: expect(locator).toContainText(expected) failed
  68  |   });
  69  | 
  70  |   test('12: Login validation - error on empty fields', async ({ page }) => {
  71  |     await page.goto('/login');
  72  |     await page.click('button[type="submit"]');
  73  |     // Assuming there's a toast or error message
  74  |     // Since we use sonner, we check for toast content or just that it didn't navigate
  75  |     await expect(page).toHaveURL('/login');
  76  |   });
  77  | 
  78  |   test('13: Register validation - error on empty fields', async ({ page }) => {
  79  |     await page.goto('/register');
  80  |     await page.click('button[type="submit"]');
  81  |     await expect(page).toHaveURL('/register');
  82  |   });
  83  | 
  84  |   // --- Search Page Tests ---
  85  |   test('14: Search input is functional', async ({ page }) => {
  86  |     await page.goto('/search');
  87  |     const searchInput = page.getByPlaceholder(/e\.g\. iPhone, Wallet\.\.\./i);
  88  |     await expect(searchInput).toBeVisible();
  89  |     await searchInput.fill('laptop');
  90  |     await expect(searchInput).toHaveValue('laptop');
  91  |   });
  92  | 
  93  |   test('15: Category filter dropdown exists', async ({ page }) => {
  94  |     await page.goto('/search');
  95  |     const categorySelect = page.locator('select').first();
  96  |     await expect(categorySelect).toBeVisible();
  97  |     await expect(categorySelect).toContainText('All Categories');
  98  |   });
  99  | 
  100 |   test('16: Date range filter dropdown exists', async ({ page }) => {
  101 |     await page.goto('/search');
  102 |     const dateSelect = page.locator('select').nth(1);
  103 |     await expect(dateSelect).toBeVisible();
  104 |     await expect(dateSelect).toContainText('Anytime');
  105 |   });
  106 | 
  107 |   test('17: Type toggle buttons exist', async ({ page }) => {
  108 |     await page.goto('/search');
  109 |     await expect(page.getByRole('button', { name: 'All' })).toBeVisible();
  110 |     await expect(page.getByRole('button', { name: 'Lost' })).toBeVisible();
  111 |     await expect(page.getByRole('button', { name: 'Found' })).toBeVisible();
  112 |   });
  113 | 
  114 |   // --- Protected Routes Tests ---
  115 |   test('18: Report page redirects to login if not authenticated', async ({ page }) => {
  116 |     await page.goto('/report');
  117 |     // The component renders a "Sign In to Continue" card if no user
  118 |     await expect(page.getByText(/Authentication Required/i)).toBeVisible();
  119 |     await expect(page.getByRole('button', { name: /Sign In to Continue/i })).toBeVisible();
  120 |   });
  121 | 
  122 |   test('19: Dashboard page redirects to login if not authenticated', async ({ page }) => {
  123 |     await page.goto('/dashboard');
  124 |     await expect(page.getByText(/Authentication Required/i)).toBeVisible();
  125 |   });
  126 | 
  127 |   // --- Chatbot Tests ---
  128 |   test('20: Chatbot toggle button is visible', async ({ page }) => {
  129 |     const chatbotBtn = page.locator('button').filter({ has: page.locator('svg') }).last();
  130 |     // The chatbot is usually fixed at bottom right
  131 |     await expect(chatbotBtn).toBeVisible();
  132 |   });
  133 | 
  134 |   test('21: Can open the chat window', async ({ page }) => {
  135 |     // Click the chatbot button
  136 |     const chatbotBtn = page.locator('button').filter({ has: page.locator('.lucide-message-square, .lucide-sparkles') }).last();
  137 |     await chatbotBtn.click();
  138 |     await expect(page.getByText(/FoundIT AI Assistant/i)).toBeVisible();
  139 |   });
  140 | 
  141 |   test('22: Navigation: Logo link works', async ({ page }) => {
  142 |     await page.goto('/search');
  143 |     await page.click('text=FoundIT');
  144 |     await expect(page).toHaveURL('/');
  145 |   });
  146 | 
  147 | });
  148 | 
```