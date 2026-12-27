import { test, expect } from '@playwright/test';

test.setTimeout(240000);

test('Create Lead using Data Parameterization', async ({ page }) => {

    const leadData = {
        username: 'DemoSalesManager',
        password: 'crmsfa',
        companyName: 'TestLeaf Technologies',
        firstName: 'Shenba',
        lastName: 'Valli',
        source: 'Direct Mail',
        marketingCampaign: 'Demo Marketing Campaign',
        industry: 'General Services',
        currency: 'INR',
        country: 'India'
    };
    await page.goto('http://leaftaps.com/opentaps/control/main', {
        waitUntil: 'domcontentloaded',
        timeout: 60000
    });
    await page.locator('#username').fill(leadData.username);
    await page.locator('#password').fill(leadData.password);
    await page.locator('.decorativeSubmit').click();

    console.log('Login Successful');
    await page.getByRole('link', { name: /CRM\/SFA/i }).click();

    await page.waitForURL('**/crmsfa/control/main**', {
        timeout: 60000
    });

    console.log('CRM/SFA clicked');
    const leadsLink = page.getByText('Leads', { exact: true }).first();

    await leadsLink.waitFor({
        state: 'visible',
        timeout: 30000
    });

    await leadsLink.click();

    console.log('Leads page opened');

    await page.getByText('Create Lead', { exact: true }).first().click();

    await page.locator('#createLeadForm_companyName').waitFor({
        state: 'visible',
        timeout: 30000
    });

    console.log('Create Lead page opened');
    await page.locator('#createLeadForm_companyName').fill(leadData.companyName);
    await page.locator('#createLeadForm_firstName').fill(leadData.firstName);
    await page.locator('#createLeadForm_lastName').fill(leadData.lastName);
    await page.locator('#createLeadForm_dataSourceId')
        .selectOption({ label: leadData.source });
    const campaignDropdown = page.locator('#createLeadForm_marketingCampaignId');

    const campaignCount = await campaignDropdown.locator('option').count();
    console.log('Marketing Campaign Count:', campaignCount);

    const campaignValues = await campaignDropdown.locator('option').allTextContents();
    console.log('Marketing Campaign Values:', campaignValues);
    const campaignValue = await campaignDropdown.locator('option').evaluateAll(
        (options, name) => {
            const option = options.find(
                option => option.textContent?.trim() === name
            );
            return option ? (option as HTMLOptionElement).value : null;
        },
        leadData.marketingCampaign
    );

    if (!campaignValue) {
        throw new Error('Demo Marketing Campaign not found');
    }

    await campaignDropdown.selectOption({ value: campaignValue });
    const industryDropdown = page.locator('#createLeadForm_industryEnumId');
    const industryIndex = await industryDropdown.locator('option').evaluateAll(
        (options, name) => options.findIndex(
            option => option.textContent?.trim() === name
        ),
        leadData.industry
    );

    if (industryIndex === -1) {
        throw new Error('General Services not found');
    }

    await industryDropdown.selectOption({ index: industryIndex });
    console.log('Industry Index:', industryIndex);
    const currencyDropdown = page.locator('#createLeadForm_currencyUomId');

    const currencyValue = await currencyDropdown.locator('option').evaluateAll(
        (options, code) => {
            const option = options.find(
                option => option.textContent?.trim().startsWith(code)
            );

            return option ? (option as HTMLOptionElement).value : null;
        },
        leadData.currency
    );

    if (!currencyValue) {
        throw new Error('INR currency not found');
    }

    await currencyDropdown.selectOption({ value: currencyValue });
    const countryDropdown = page.locator('#createLeadForm_generalCountryGeoId');

    await countryDropdown.selectOption({ label: leadData.country });
    const stateDropdown = page.locator('#createLeadForm_generalStateProvinceGeoId');

    await page.waitForFunction(() => {
        const dropdown = document.querySelector(
            '#createLeadForm_generalStateProvinceGeoId'
        ) as HTMLSelectElement | null;

        return dropdown !== null && dropdown.options.length > 1;
    }, { timeout: 30000 });
    const stateCount = await stateDropdown.locator('option').count();
    console.log('State Count:', stateCount);
    const stateValues = await stateDropdown.locator('option').allTextContents();
    console.log('State Values:', stateValues);
    const stateIndex = await stateDropdown.locator('option').evaluateAll(
        options => options.findIndex(
            option => (option as HTMLOptionElement).value !== ''
        )
    );

    if (stateIndex === -1) {
        throw new Error('No state available');
    }

    await stateDropdown.selectOption({ index: stateIndex });
    await page.locator('input[name="submitButton"]').click();

    console.log('Create Lead button clicked');

    await page.waitForLoadState('domcontentloaded').catch(() => {});
    await page.waitForTimeout(3000);

    console.log('Submission URL:', page.url());
    console.log('Submission Page Title:', await page.title());
    const companyName = page.locator('#viewLead_companyName_sp');

    if (await companyName.count() > 0) {
        await expect(companyName).toContainText(leadData.companyName);

        console.log('Created Company:', await companyName.innerText());
        console.log('Lead Created Successfully');
    } else {
        console.log(
            'Current Page Content:',
            (await page.locator('body').innerText()).slice(0, 3000)
        );

        throw new Error('Lead creation could not be verified');
    }

});