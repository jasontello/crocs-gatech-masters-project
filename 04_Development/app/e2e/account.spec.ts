import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('account required even through the former browser-only link', async ({ page }) => {
  await page.goto('?prototype&browserOnly');
  await expect(page.getByRole('heading', {name:'Sign in to My Fridge'})).toBeVisible();
  await expect(page.getByLabel('Email', {exact:true})).toBeVisible();
  await page.getByRole('button', {name:'Create an account'}).click();
  await expect(page.getByRole('heading', {name:'Create your account'})).toBeVisible();
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations.filter(v => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  await expect(page.getByRole('button', { name: 'Scan groceries' })).toHaveCount(0);
});
