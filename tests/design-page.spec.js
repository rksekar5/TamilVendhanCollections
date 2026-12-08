import {test, expect} from '@playwright/test';
for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
 test(`Share design provides a standalone product link at ${viewport.width}px`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {value: undefined, configurable: true});
    Object.defineProperty(navigator, 'clipboard', {value: {writeText: async text => {window.copiedDesignURL = text;}}, configurable: true});
  });
  await page.goto('/');
  await page.locator('#search').fill('X3-03');
  await page.getByRole('button',{name:'View Merry Christmas, reference X3-03',exact:true}).click();
  await expect(page.locator('#product-dialog')).toBeVisible();
  await expect(page.getByRole('link',{name:'Open design page',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Share design',exact:true}).click();
  await expect(page.locator('#share-status')).toContainText('Design link copied');
  const sharedURL = await page.evaluate(() => window.copiedDesignURL);
  expect(new URL(sharedURL).pathname).toBe('/design/X3-03/');
  await page.goto(sharedURL);
  await expect(page).toHaveURL(/\/design\/X3-03\/$/);
  await expect(page.getByRole('heading',{name:'Merry Christmas',exact:true,level:1})).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.getByRole('link',{name:'Open design page',exact:true})).toHaveCount(0);
  await expect(page.locator('#product-colour')).toBeVisible();
  await page.locator('#product-colour').selectOption({label:'Red'});
  await page.reload();
  await expect(page.getByRole('heading',{name:'Merry Christmas',exact:true,level:1})).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.getByRole('link',{name:'Back to collection',exact:true}).click();
  await expect(page).toHaveURL(/\/#collections$/);
  await expect(page.locator('#product-grid .product-card').first()).toBeVisible();
 });
}
test('direct shared product link renders an enquiry form without a popup', async ({page}) => {
 await page.goto('/design/DB-04/');
 await expect(page.getByRole('heading',{level:1,name:'Little Murugan holding his vel'})).toBeVisible();
 await expect(page.locator('#product-form')).toBeVisible();
 await expect(page.locator('dialog[open]')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Enquire on WhatsApp',exact:true})).toBeVisible();
});

test('all active product popups omit the removed link and retain enquiry and sharing', async ({page}) => {
 test.setTimeout(120000);
 const catalogue = await (await page.request.get('/catalogue.json')).json();
 await page.goto('/');
 for (const product of catalogue.products.filter(p => p.active !== false)) {
  await page.locator('#search').fill(product.id);
  await page.locator('.product-image-button').first().click();
  await expect(page.locator('#product-title')).toHaveText(product.name);
  await expect(page.locator('#design-permalink')).toHaveCount(0);
  await expect(page.getByRole('link',{name:'Open design page',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Share design',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Enquire on WhatsApp',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Close product details',exact:true}).click();
 }
});
