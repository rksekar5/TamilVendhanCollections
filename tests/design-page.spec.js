import {test, expect} from '@playwright/test';
for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
 test(`Open design page leads to a standalone product at ${viewport.width}px`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.goto('/');
  await page.locator('#search').fill('X3-03');
  await page.getByRole('button',{name:'View Merry Christmas, reference X3-03',exact:true}).click();
  await expect(page.locator('#product-dialog')).toBeVisible();
  await page.getByRole('link',{name:'Open design page',exact:true}).click();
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
