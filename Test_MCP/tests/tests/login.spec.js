import { test, expect } from "@playwright/test";

const BASE_URL =
  "http://localhost/PerpustakaanBrida/PerpustakaanBrida_/login.php";
const DASHBOARD_URL =
  "http://localhost/PerpustakaanBrida/PerpustakaanBrida_/dashboard.php";

// Fungsi bantu login
async function login(page, username, password) {
  await page.goto(BASE_URL);
  await page.fill("#inputUsername", username);
  await page.fill("#inputPassword", password);
  await page.click('button[name="login"]');
}

// Cek modal error
async function isErrorModal(page) {
  try {
    await page.waitForSelector("#errorModal", {
      state: "visible",
      timeout: 5000,
    });
    return true;
  } catch {
    return false;
  }
}

// =======================
// Test Cases
// =======================

// TC101 – Login benar
test("TC101 – Login benar", async ({ page }) => {
  await login(page, "admin", "admin");
  await expect(page).toHaveURL(DASHBOARD_URL);
});

// TC102 – Password salah
test("TC102 – Password salah", async ({ page }) => {
  await login(page, "admin_tester", "wrongpass");
  expect(await isErrorModal(page)).toBeTruthy();
});

// TC103 – Field kosong
test("TC103 – Field kosong", async ({ page }) => {
  await page.goto(BASE_URL);
  await page.fill("#inputUsername", "");
  await page.fill("#inputPassword", "");
  await page.click('button[name="login"]');
  expect(await isErrorModal(page)).toBeTruthy();
});

// TC106 – Brute force 5x gagal
test("TC106 – Brute force 5x gagal", async ({ page }) => {
  for (let i = 0; i < 5; i++) {
    await login(page, "admin", "salah");
  }
  expect(await isErrorModal(page)).toBeTruthy();
});

// TC107 – Username salah
test("TC107 – Username salah", async ({ page }) => {
  await login(page, "user_salah", "Admin@123");
  expect(await isErrorModal(page)).toBeTruthy();
});

// TC108 – SQL Injection
test("TC108 – SQL Injection", async ({ page }) => {
  await login(page, "' OR '1'='1", "' OR '1'='1");
  expect(await isErrorModal(page)).toBeTruthy();
});

// TC109 – XSS attempt
test("TC109 – XSS attempt", async ({ page }) => {
  await login(page, "<script>alert(1)</script>", "Admin@123");
  expect(await isErrorModal(page)).toBeTruthy();
});
