# Roof measurement tool

Staff measurement lives on the `rnb-proposal-preview` Worker at `/portal/measure/`.

The 513 Penn Ayr report was short because the traced outline stopped at the bright main roof and left out the west wing. The corrected measurement is in `measure/penn_ayr.py`. It is not a blanket multiplier.

`recovered-worker.js` is the deployed Worker bundle. Pennsylvania aerials now try PEMA 2021-2023 imagery before the 2018-2020 cache.

The public marketing site does not currently have a `/tools/` page. The seller ROI calculator should be added there separately. This change does not add a second ROI calculator.
