
import { test, expect } from '@playwright/test';
import leadData from './leadTestData.json';

test('Create Lead using JSON Data Parameterization', async ({ page }) => {
    test.setTimeout(120000);
    await page.goto('http://leaftaps.com/opentaps/control/main', {
        waitUntil: 'domcontentloaded',
        timeout: 60000
    });

    await page.locator('#username').fill(leadData.username);
    await page.locator('#password').fill(leadData.password);
    await page.locator('.decorativeSubmit').click();
    await page.getByText('CRM/SFA', { exact: true }).click();
    await page.locator('a').filter({
        hasText: /^Leads$/
    }).first().click();

    await page.locator('a').filter({
        hasText: /^Create Lead$/
    }).first().click();

    const company = page.locator('#createLeadForm_companyName');

    await expect(company).toBeVisible({ timeout: 20000 });

    await company.fill(leadData.companyName);

    await page.locator('#createLeadForm_firstName')
        .fill(leadData.firstName);

    await page.locator('#createLeadForm_lastName')
        .fill(leadData.lastName);

    await page.locator('#createLeadForm_dataSourceId')
        .selectOption({ label: 'Direct Mail' });

    const campaign = page.locator('#createLeadForm_marketingCampaignId');

    const campaignOptions = await campaign.locator('option').all();

    let campaignValue = '';

    for (const option of campaignOptions) {
        const optionText = (await option.textContent())?.trim();

        if (optionText === 'Demo Marketing Campaign') {
            campaignValue = (await option.getAttribute('value')) || '';
            break;
        }
    }

    if (!campaignValue) {
        throw new Error('Demo Marketing Campaign not found');
    }

    await campaign.selectOption({ value: campaignValue });

    const campaignCount = await campaign.locator('option').count();

    const campaignValues = await campaign.locator('option').allTextContents();

    console.log('Marketing Campaign Count:', campaignCount);
    console.log('Marketing Campaign Values:', campaignValues);

    const industry = page.locator('#createLeadForm_industryEnumId');

    const industryValues = await industry.locator('option').allTextContents();

    const industryIndex = industryValues.findIndex(
        value => value.trim() === 'General Services'
    );

    if (industryIndex === -1) {
        throw new Error('General Services not found');
    }

    await industry.selectOption({ index: industryIndex });

    await page.locator('#createLeadForm_currencyUomId')
        .selectOption({ label: 'INR - Indian Rupee' });
    await page.locator('#createLeadForm_generalCountryGeoId')
        .selectOption({ label: 'India' });
    const state = page.locator('#createLeadForm_generalStateProvinceGeoId');

    await expect.poll(async () => {
        return await state.locator('option').count();
    }, { timeout: 15000 }).toBeGreaterThan(1);

    const stateCount = await state.locator('option').count();

    const stateValues = await state.locator('option').allTextContents();

    console.log('State Count:', stateCount);
    console.log('State Values:', stateValues);

    await state.selectOption({ index: 1 });

    await page.locator('input.smallSubmit').click();

    await page.waitForLoadState('domcontentloaded');

    console.log('Current URL:', page.url());
    console.log('Page Title:', await page.title());

    await expect(
        page.getByText(leadData.firstName, { exact: true }).first()
    ).toBeVisible({ timeout: 20000 });

    console.log('Lead Created Successfully');

});
