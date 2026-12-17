# EA Forum Cross-Post Draft — Where Should the Next US$100M in Malaria Aid Go? An Interactive 5 km Map of 263 African Provinces

- **Live Interactive Map & Budget Slider:** [publicfigures.com.au/impact/#malaria-map](https://publicfigures.com.au/impact/#malaria-map)
- **Full Dispatch:** [Dispatch 42 on Public Figures](https://publicfigures.com.au/dispatches/global-malaria-aid-5km-allocation-map-2026/)
- **Visual Card / Figure:** [og-dispatch-42.jpg](file:///C:/Users/peteo/Downloads/publicfigures-launch-cards/og-dispatch-42.jpg) · [04_africa_18country_malaria_5km_map.png](file:///C:/dev/impactverse/analysis/malaria-scaleup-curve/output/04_africa_18country_malaria_5km_map.png)

---

## Post Draft (Pete's Voice — Ready for EA Forum)

```text
Title: Where should the next US$100M in malaria aid go? A 5 km subnational allocation map across 263 African provinces

Most public cost-effectiveness comparisons for malaria bednets (ITNs) stop at country-level averages. That hides huge within-country variation: mortality intensity in northern Mozambique, southern Niger, or western Burkina Faso can be 3x to 5x higher than lower-burden provinces in the exact same country.

I combined Malaria Atlas Project's August 2025 5 km P. falciparum mortality rate and count rasters (2.01M pixels) with 263 official geoBoundaries ADM1 provinces across 18 high-burden African countries (covering 631,225 annual malaria deaths and ~US$1.96B in 3-year universal ITN scale-up), anchored each country to GiveWell's October 2026 AMF cost-effectiveness benchmarks, and ran a 50,000-draw Monte Carlo to rank every province by marginal expected return.

I've chucked an interactive choropleth and live US$25M to US$1.0B budget slider up here if you want to have a mess around with it:
https://publicfigures.com.au/impact/#malaria-map

Key numbers:

• 194 of 263 provinces clear GiveWell's 10x cash bar in expectation, and 64 clear 20x.
• On the next US$100M, province-level targeting averages 33.4x cash vs 27.5x for country-flat allocation (+21.4% lift - an extra 654,768 QLARs from the exact same budget, funding 17 provinces covering 62,487 annual deaths).
• On the next US$250M, the targeting lift climbs to +29.0% (29.4x vs 22.8x cash - an extra 1.83M QLARs across 40 funded provinces covering 141,571 annual deaths).
• Top priority provinces include Dosso and Maradi in Niger (~43x, 11.1k deaths/yr combined), Atsimo-Atsinanana in Madagascar (43.4x), Mbomou and Sangha-Mbaere in CAR (~40x), Nampula and Zambezia in Mozambique (34.4x, 7.7k deaths/yr combined), Nzerekore in Guinea (34.1x), Boucle du Mouhoun in Burkina Faso (31.4x), and Alibori in Benin (30.5x).

Two honest caveats:

1. Per-net delivery cost and funging are held at the GiveWell country anchor rather than scaled up for remote or conflict-affected provinces. In practice, harder-to-reach provinces in CAR, DRC, or northern Mozambique will carry higher operational costs that trim some of the +21-29% raw targeting gain.
2. This focuses on ITN bednet scale-up alone. In our companion 3-intervention work (adding SMC and R21 malaria vaccines at the negotiated US$2.99/dose Gavi price), stacking all three stretches >= 10x room further - especially in highly seasonal Sahelian and northern Mozambique provinces.

Full methodology, province-by-province table, and reproducible code are linked from the dispatch:
https://publicfigures.com.au/dispatches/global-malaria-aid-5km-allocation-map-2026/

Keen to hear from anyone who has real subnational AMF/PMI delivery-cost gradients so we can plug those straight into v2 of the map.
```
