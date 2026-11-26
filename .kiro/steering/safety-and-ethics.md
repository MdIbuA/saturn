---
inclusion: always
---

# Safety, ethics and legal guardrails

- **No vendor naming beyond the source.** Show a vendor, brand, shop or mill name only if the cited source publicly
  named it. Otherwise aggregate to district and product type. Set `vendorNamedBySource` accordingly.
- **No medical advice.** Never say a product or place is "safe" or "lead-free". Never suggest treatment.
  Use wording like "lead was detected above the cited limit in N of M samples" and link to where to get a blood test.
- **Uncertainty is visible.** Show sample size, method (XRF screening vs lab ICP-MS/AAS), date and precision next to
  every claim. XRF screening results are labelled as screening.
- **Field photos:** never store faces or people; the logger prompts users to photograph only the product and label.
  Strip EXIF location from photos; store GPS separately and only at the precision the user chooses.
- **Children's data:** SATURN never stores individual blood lead results or any personal health data.
- **Attribution:** OpenStreetMap tiles require visible attribution. Cite every dataset and source in the UI and README.
- **Licences:** only ingest sources that are publicly available; store links and short extracted values, not copies of
  copyrighted documents. `sources/` contents are not committed unless the licence allows it.
