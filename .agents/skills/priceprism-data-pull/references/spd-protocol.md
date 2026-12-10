# Canonical 44-SPD Field Collection Protocol & Trap Guide (v3.0)

Use this reference alongside `data/protocol/spd-catalog.v3.json` during Stage 2 of any PricePrism city pull or periodic refresh. Every anchor MUST be normalized to **All-In Out-of-Door Local Currency**.

---

## Domain 1: Shelter & Utilities (`C01 – C04`)

| Code | Cat | Exact Physical Specification | Mandatory All-In Inclusions | Common Trap to Avoid | SLA |
|---|---|---|---|---|---|
| `1A_unit` | C01 | Unfurnished standard 1-bedroom apartment (~45–60 m²) in Zone A (≤20 min transit to CBD) | Mandatory recurring tenant fees: Council Tax (UK), condomínio + IPTU (Brazil), 5% DEWA housing fee (Dubai), HOA/management fee if tenant-paid | Excluding mandatory monthly building fees or sampling short-term Airbnb rates | 180d |
| `1A_sqm` | C01 | Zone A 1BR all-in rent divided by actual median floor area (per m²/mo) | Same all-in base as `1A_unit` | Mixing gross building area vs. net usable floor area without noting standard | 180d |
| `1B_unit` | C01 | Unfurnished standard 2-bedroom apartment (~75–90 m²) in Zone B (35–45 min transit to CBD) | Same mandatory recurring tenant fees as Zone A | Picking Zone B districts too close to Zone A (`1A_sqm / 1B_sqm < 1.15`) | 180d |
| `1B_sqm` | C01 | Zone B 2BR all-in rent divided by median floor area (per m²/mo) | Same all-in base as `1B_unit` | Comparing 1BR Zone B instead of 2BR family commuter stock | 180d |
| `2A` | C02 | 1 night midweek standard double room at midscale 3–4★ chain hotel (Hilton Garden Inn, Holiday Inn, Novotel, Courtyard, Atour/JI) | City occupancy taxes, VAT/GST, mandatory resort/destination fees | Sampling peak holiday/conference surge week or 5★ luxury hotels | 90d |
| `3A` | C03 | 1 kWh marginal/average residential electricity tariff at 250 kWh/mo usage tier | Delivery/transmission charges, fuel surcharges, standing charge amortized over 250 kWh, energy VAT/tax | Recording energy-only generation rate without delivery & tax | 180d |
| `3B` | C04 | Monthly no-contract digital/MVNO/carrier SIM with ≥20 GB 5G data + domestic calls | Telecom taxes, VAT/GST, regulatory fees | Using legacy incumbent postpaid flagship plans when carrier digital plans exist (e.g., Giffgaff, ahamo, Visible, Simba, China Mobile digital) | 180d |
| `3C` | C04 | Residential fixed fiber broadband ≥100 Mbps (standard 12/24-mo non-promo regular price) | VAT/GST, mandatory router/line rental fees | Using 3-month introductory teaser promo instead of regular monthly rate | 180d |

---

## Domain 2: Food & Dining (`C05 – C08`)

| Code | Cat | Exact Physical Specification | Mandatory All-In Inclusions | Common Trap to Avoid | SLA |
|---|---|---|---|---|---|
| `4A` | C05 | 12 standard medium/large chicken eggs (mid-tier supermarket own-brand; normalize from 10- or 15-packs strictly to 12) | Grocery VAT/sales tax (0% where exempt) | Organic pasture-raised specialty eggs | 90d |
| `4B` | C05 | 1 kg **fresh** boneless, skinless chicken breast fillets (chilled, mid-tier supermarket) | Grocery VAT/sales tax | **NEVER** use frozen bulk bags or bone-in chicken (`peito com osso`) | 90d |
| `4C` | C05 | 1 kg standard everyday white rice (normalized from standard 1 kg / 2 kg / 5 kg retail bag) | Grocery VAT/sales tax | Specialty basmati/organic heirloom rice unless it is the local mass staple | 90d |
| `4D` | C05 | 1 kg standard Cavendish / everyday yellow bananas (supermarket) | Grocery VAT/sales tax | Organic fair-trade specialty bananas | 90d |
| `5C` | C05 | 1.5 L Coca-Cola Original bottle (supermarket control anchor; excluded from `C06` Western Dairy!) | Beverage/sugar tax + bottle deposit (where non-refundable) + VAT | Convenience-store single chilled bottle price | 90d |
| `5A` | C06 | 1 L fresh pasteurized whole cow's milk (chilled carton/jug; normalized strictly to 1.0 L) | Grocery VAT/sales tax | Shelf-stable UHT milk (where fresh is available) or plant milk | 90d |
| `5B` | C06 | 500 g **natural** everyday cheddar / hard yellow cheese block (normalized strictly to 500 g) | Grocery VAT/sales tax | **NEVER** use processed cheese slices (Kraft Singles) or artisanal DOP wheel | 90d |
| `6A` | C07 | Everyday local quick worker lunch (single main/set meal, **no drink**): hawker/teishoku/noodle/rice bowl/fast-casual | Sales tax / VAT / GST | Including drinks, or using upscale lunch bistros | 180d |
| `6B` | C07 | McDonald's Big Mac Medium Combo Meal (burger + medium fries + medium drink, in-store counter) | Local dine-in/takeout sales tax / VAT | Delivery app markup prices (UberEats/Meituan/Deliveroo) | 180d |
| `6C` | C07 | Local mid-range casual sit-down dinner per person (1 standard main + 1 non-alcoholic drink or tea) | Sales tax / VAT + mandatory service charge (`++`) + customary tip (e.g. +20% US, +12.5% UK, +10% BR) | Fine dining tasting menus OR fast-food chains | 180d |
| `6D_sbux` | C08 | Starbucks Tall (~12 oz / 355 mL) Caffè Latte (in-store menu) | Sales tax / VAT / GST | Grande/Venti size or delivery price | 180d |
| `6D_indie` | C08 | Neighborhood independent / specialty café regular latte (~12 oz / flat white equivalent) | Sales tax / VAT + customary counter tip if standard | Convenience-store machine coffee or hotel lobby café | 180d |

---

## Domain 3: Urban Mobility (`C09 – C11`)

| Code | Cat | Exact Physical Specification | Mandatory All-In Inclusions | Common Trap to Avoid | SLA |
|---|---|---|---|---|---|
| `7A` | C09 | Single adult contactless/IC card metro/rail ride (~5 km within Zone A core) | All transit fees | Paper single-ticket penalty surcharge when >90% use contactless/IC card | 180d |
| `7B` | C09 | Standard 30-day / monthly unlimited core commuter pass (or 4.33× weekly cap where monthly pass retired, e.g. NYC OMNY; or 44-ride capped commuter cost where no unlimited pass exists) | All transit fees | Student/senior discounted pass or outer commuter rail zones | 180d |
| `2B_rail` | C09 | Primary international airport → central CBD public rail/metro transfer (1 adult, standard class) | Airport rail surcharge where mandatory | Private express luxury coach when direct metro/rail exists | 180d |
| `8A` | C10 | Economy rideshare (UberX / Grab / DiDi / Careem / GO) 10 km / 20 min non-surge daytime trip | Booking/platform fees + local rideshare taxes + customary tip (15% US) | Airport pickup surge or rush-hour 2.5× dynamic surge | 90d |
| `8B` | C10 | Official licensed metered city taxi 10 km / 20 min daytime trip | Flag-fall + distance + traffic wait + mandatory surcharges + customary tip | Night tariff or unlicensed private hire | 180d |
| `2B_taxi` | C10 | Official licensed metered/flat-rate taxi from primary international airport → central CBD | Airport pickup fees, tolls, customary tip | Black-car/limousine transfer | 180d |
| `8C` | C11 | 1 L standard unleaded petrol (95 RON / Regular 87 AKI US) at city-area retail station | Excise fuel duty + carbon levy + VAT/sales tax | Highway service-station premium 98/100 octane | 90d |
| `8D` | C11 | New base-trim Toyota Corolla Sedan (or exact 1.6L–2.0L Corolla-class sedan equivalent) urban On-The-Road cash price | Sales tax/VAT + registration + mandatory urban quota/plate (Singapore Cat A COE; Shanghai Hu-pai plate in `pricesLocal` AND ex-plate in `altPricesLocal`) | MSRP excluding mandatory tax/registration/COE | 180d |

---

## Domain 4: Services & Health (`C12 – C14`)

| Code | Cat | Exact Physical Specification | Mandatory All-In Inclusions | Common Trap to Avoid | SLA |
|---|---|---|---|---|---|
| `9A` | C12 | Men's basic haircut at an established walk-in neighborhood barber (Same-Person tier) | Sales tax/VAT + customary tip (+20% US) | Luxury mall stylists/salons (`¥88` SH / `S$45` SG) OR ultra-bare ¥10 quick-clip booths | 180d |
| `9B` | C12 | 1 hour of standard domestic apartment cleaning booked via mainstream local app/platform (normalized from 2–3 hr booking minimum to per-hour) | Platform/service fees + VAT/tax | Unlicensed informal cash labor without platform benchmark | 180d |
| `9C` | C13 | 1 hour licensed plumber or electrician weekday call-out + first hour labor | Call-out fee + 1st hour labor + VAT/tax | Emergency midnight/weekend 2× rates | 180d |
| `10A` | C14 | Uninsured cash/self-pay walk-in GP consultation at a **local urban clinic** (standard local healthcare tier; note public copay separately in `CityMeta.healthcarePublicNote`) | Registration + consult fee + tax (if any) | **NEVER** use international English-only expat clinics unless no local private walk-in tier exists | 180d |
| `10B` | C14 | Private self-pay routine dental checkup + scale & polish cleaning (1 adult, uninsured) | Exam + cleaning + tax | Cosmetic whitening or subsidized public waitlist copay | 180d |
| `10C` | C14 | Generic OTC Ibuprofen normalized strictly to **20 × 200 mg tablets** (community pharmacy / drugstore) | Pharmacy VAT/sales tax | Brand-name Advil/Nurofen liquid-gels when standard generic tablets exist | 180d |

---

## Domain 5: Lifestyle & Global Tradables (`C15 – C18`)

| Code | Cat | Exact Physical Specification | Mandatory All-In Inclusions | Common Trap to Avoid | SLA |
|---|---|---|---|---|---|
| `11A` | C15 | 500 mL mainstream domestic/international retail lager can/bottle (supermarket/licensed off-trade; normalized to 500 mL) | Alcohol excise + VAT/sales tax | Craft IPA bombers or 24-pack bulk warehouse price | 180d |
| `11B_local` | C15 | ~500 mL everyday on-trade local-resident venue beer (izakaya, kopitiam, boteco, local beer hall, neighborhood pub) | Tax + mandatory service charge + customary tip | Expat hotel lounges or craft cocktail bars | 180d |
| `11B_pub` | C15 | ~500 mL pint of draft lager at a neighborhood Western-style pub/bar | Tax + mandatory service charge + customary tip | Nightclubs or happy-hour half-price promos | 180d |
| `12A` | C16 | Monthly membership at a standard **24-hour commercial weights & cardio gym** (Anytime Fitness, PureGym, Planet Fitness, Blink, Smart Fit, GymNation, Lefit) | Monthly amortized signup fee (if mandatory) + VAT/tax | Luxury spa clubs (Equinox, Virgin Active) OR ultra-basic municipal pay-per-entry pools | 180d |
| `12B` | C16 | 1 adult standard 2D evening cinema ticket at mainstream multiplex (AMC, Odeon, TOHO, Cinemark, VOX, Wanda, Golden Village) | Online booking fee (if standard) + tax | IMAX / 4DX / VIP recliner or Tuesday matinee discount | 180d |
| `12C_nflx` | C17 | Netflix Standard (Ad-Free 1080p HD) monthly local subscription (`null` if officially unavailable) | Local digital VAT/GST/sales tax | Ad-supported tier or 4K Premium tier | 180d |
| `12C_spot` | C17 | Spotify Premium Individual monthly local subscription (`null` if officially unavailable) | Local digital VAT/GST/sales tax | Student/Duo/Family plans | 180d |
| `13A` | C18 | Apple iPhone 18 Pro (256 GB, unlocked, official Apple Store local retail) | Full checkout sales tax / VAT / GST | Carrier-subsidized installment or gray-market import | 180d |
| `13B` | C18 | Nike Air Force 1 '07 Men's Triple White (official Nike local store/site) | Full checkout sales tax / VAT / GST | Clearance outlet discount | 180d |
| `13C` | C18 | IKEA BILLY Bookcase 80×28×202 cm, White (official IKEA local store; `null` if IKEA does not operate in country) | Full checkout sales tax / VAT / GST | Third-party reseller import markup | 180d |
