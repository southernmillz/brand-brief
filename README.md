# Brand brief

The Willy_dzns client brief. GitHub Pages serves the form, and a Google Apps Script saves each brief as a row in a private Google Sheet.

## Set up

1. Open the Google Sheet that should hold the answers, then **Extensions > Apps Script**.
2. Replace the sample code with `google-script/Code.gs` and save.
3. Choose `setup`, press **Run** and approve access. The script can only reach that one Sheet.
4. **Deploy > New deployment > Web app**. Set **Execute as** to *Me* and **Who has access** to *Anyone*.
5. Copy the web app URL (it ends in `/exec`) into `config.js`.
6. In this repository: **Settings > Pages > Deploy from a branch**, then `main` and `/ (root)`.

The web app URL is public by design. It can add briefs but cannot read them.

## Use

- Send every client the same link. Each person gets their own row.
- Add `?business=Client%20Name` to the link to fill in the business name.
- If someone sends again from the same device, their row is updated.

## Change the questions

Edit `questions.js`, then run `node check-fields.js --write`. Paste the new `Code.gs` into Apps Script, then **Deploy > Manage deployments > Edit > New version**, which keeps the same URL. Existing briefs stay in a renamed tab, and new ones go to a fresh `Briefs` tab.

Logo examples live in `img/` and are listed under `directions` in `questions.js`. They belong to their owners and are shown only as references.

When you change a script or the stylesheet, raise the `?v=` number in `index.html` so returning visitors get the new files together.
