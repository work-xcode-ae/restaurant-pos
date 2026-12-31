
# XPOS: restaurant POS for ERPNext v15

This is a modified version of [URY](https://github.com/ury-erp/ury) by Tridz Technologies, based on URY 0.2.2 (August 2026) and changed from December 2026 onwards. The Frappe app name is still `ury`. It is licensed under [AGPL-3.0](LICENSE), like the original.

Changes from URY 0.2.2:
- New customers default to the United Arab Emirates territory.
- Split bills add up to the original rounded total.
- The logo and title come from the site's own settings.
- The POS and kitchen screens have a new design.
- The app is shown as XPOS in ERPNext, with its own logo and shorter labels. Internal names (the `ury` app, its DocTypes and roles) are unchanged.
- New orders start with the customer set in the POS Profile.
- The "XPOS Receipt" print format shows "Amount Due" on unpaid bills.

## New site checklist

Settings and data belong to each site, so do these on every new site. [SETUP.md](SETUP.md) explains each step in detail; it uses the original names, so "URY Restaurant" there appears as "Restaurant" in ERPNext.

**Install** (needs ERPNext v15; `get-app` only once per bench)

- [ ] `bench get-app --branch main https://github.com/work-xcode-ae/restaurant-pos.git`
- [ ] `bench --site <site> backup`, if the site already has data
- [ ] `bench --site <site> install-app ury`
- [ ] Restart the bench. On a shared bench this briefly interrupts every site.
- [ ] Turn on HTTPS for the domain
- [ ] Finish the ERPNext setup wizard

**Branding**

- [ ] Website Settings: **App Name** (the POS title) and **FavIcon** (the browser tab icon)
- [ ] Navbar Settings: **Application Logo** (the POS logo)

**Restaurant**

- [ ] Users with the XPOS Manager, XPOS Captain or XPOS Cashier role
- [ ] Branch, with every POS user listed in its **User** table. Users who are not listed cannot open the POS.
- [ ] Room, Menu Courses, Items and Menu with prices
- [ ] Restaurant, with its invoice prefix, default menu, default room and tax template
- [ ] Tables, then arrange them with **Edit Layout** on the POS Table screen

**POS Profile**

- [ ] **Branch**, **Restaurant**, **Warehouse** and **Cost Center**
- [ ] **Customer**: the walk-in customer that every new order starts with
- [ ] **Print Format**: "XPOS Receipt", or leave it empty to use the same one
- [ ] Payment methods, each with an account for the company
- [ ] The cashier under **Applicable for Users**, and the cashier's role in **Role Allowed For Billing**
- [ ] **KOT Naming Series**. Without it no kitchen tickets are created.
- [ ] Price List: the one created for the menu

**Kitchen**

- [ ] One Production Unit per kitchen screen, such as Food and Drinks, each with its own item groups
- [ ] Open each screen at `/mosaic/<Production Unit name>`

**Test before opening**

- [ ] Create a POS Opening Entry
- [ ] Place a table order and check that each item reaches the right kitchen screen
- [ ] Print the bill on the real printer, split it, and take a payment
- [ ] Close the shift with a POS Closing Entry

The original README follows.

# URY - Open Source Restaurant Management System

URY is an open source ERP designed to simplify and streamline restaurant operations. It is built on top of  world's best free and open source ERP, ERPNext.

<div align="center">
	<a href="https://frappecloud.com/dashboard/signup?product=ury" target="_blank">
		<picture>
			<source media="(prefers-color-scheme: dark)" srcset="https://frappe.io/files/try-on-fc-white.png">
			<img src="https://frappe.io/files/try-on-fc-black.png" alt="Try on Frappe Cloud" height="28" />
		</picture>
	</a>
</div>


> :warning: Warning : 
> URY is currently in active development, and we are continuously making changes, updates, and working on new features and improvements. Please be aware that until a stable release is reached, backward compatibility is not guaranteed. We make every effort to maintain compatibility.

> :information_source: Note :
> Our system has been successfully running at scale, serving over 10+ outlets for the past 10 months.


## What It Includes
- **POS**: Dine‑in, takeaway, delivery, offline mode, printer management  
- **Kitchen Display**: Real‑time order queues, KOT printing  
- **Analytics**: P&L dashboard, consumption reports, item trends  

Given below is the list of features of URY app. 

### URY POS

**URY POS** is a light weight and easy to use web-based application designed for streamlined order management. It serves as an efficient tool for both cashiers and captains, facilitating order processing at the cash counter and tables.It supports various order types, including dine-in, delivery, takeout and Aggregator. URY POS is compatibile with a wide range of devices, including desktops, tablets, and smartphones. 

:information_source: **Note:**  
> To access the previous version of the separate URY POS app, [click here](https://github.com/ury-erp/pos).  
> **Use the URY branch `v1` to access these separate apps.**
> **Support for this version will end in December 2025.**

### URY MOSAIC

**URY MOSAIC** is an interactive Kitchen Display System (KDS) designed to simplify order management in both single and multi-kitchen restaurants. Additionally, it offers optional Kitchen Order Ticket (KOT) printing support for added convenience.

:information_source: **Note:**  
> To access the previous version of the separate URY MOSAIC app, [click here](https://github.com/ury-erp/mosaic).  
> **Use the URY branch `v1` to access these separate apps.**
> **Support for this version will end in December 2025.**

### Daily P & L and Reports
 URY has daily P & L and various reports. It helps restaurants to monitor daily Profit and Loss (P&L), utility consumption, disposables usage, and other key metrics with precision and ease. It provides restaurants with crucial data, enabling timely decision-making by presenting essential information and insights.
 
:information_source: **Note:**  
> To access the previous version of the separate URY PULSE app, [click here](https://github.com/ury-erp/pulse).  
> **Use the URY branch `v1` to access these separate apps.**
> **Support for this version will end in December 2025.**

## Features

### POS & Billing
* Role-based access with strict operational controls
* Pre-billing checklists to enforce compliance (e.g., stock check, hygiene checklist)
* Linked with stock and accounting modules
* Multi-format support: Table service, QSR, and takeaway
* Multi-cashier handling and terminal controls
* Advanced filters for order and bill management
* Modern, fast UI with guided flow
* Shift opening, closing, and cash reconciliation built-in


###  Menu & Recipe Management
* Centralized menu with outlet-level control
* Recipe mapping using Bill of Materials (BOM)
* Control pricing, availability, and portions per outlet
* Supports combos, modifiers, and item bundles
* Integrated with production planning for daily prep

### Table Order Management
* Mobile-first order taking for waitstaff
* Live sync with kitchen and cashier
* Real-time inventory checks before order placement
* Supports modifiers, course sequencing, and notes
* Seamless integration with billing and KDS


### Kitchen Display & KOT Management
* Supports multiple kitchens with advanced printer routing
* Interactive KDS with live status updates (Preparing, Ready, Served)
* Delay, cancellation, and modification tracking
* Real-time kitchen analytics
* Seamless flow from order to service across stations


### Operational Red Flags & Alerts
* Delayed orders and preparation time breaches
* KOT not started after order placement
* Unclosed bills and prolonged table occupancy
* Excessive KOT cancellations and modifications
* Real-time alerts for operational exceptions
* Dashboard view for quick issue resolution across outlets



### Reports & Analytics
* Daily Profit & Loss
* Shortage and Excess reporting
* Course-wise and item-wise performance
* Captain and staff performance tracking
* Branch-wise and outlet-wise comparisons
* Customer-wise sales trends
* Detailed sales, production, and stock reports
* Real-time operational insights for better decision-making

For more comprehensive list of features [go here.](FEATURES.md)


## Getting Started

To start using URY, you need to first install URY and then setup your first restaurant.

1. [URY Installation Guide](INSTALLATION.md).

2. [URY Setup Instructions](SETUP.md).

## Looking for other versions 	

1. Use branch `v1` to use ury [v0.1.0]

## About

URY is developed by [Tridz Technologies Pvt Ltd](https://tridz.com) and supported by [Frappe](http://frappe.io).

## Terms and Conditions

By using the URY, you agree to use it responsibly and in compliance with applicable laws. URY is built on open-source technology and is provided for your convenience to manage restaurant operations. While we strive to keep the app reliable, it is provided “as is” without any guarantees, and we are not responsible for any misuse or resulting issues.

[Read More](TERMS.md)
## Design credits

The POS screen design is adapted from [POSNext](https://github.com/BrainWise-DEV/POSNext) by BrainWise (AGPL-3.0), and its colour palette comes from [frappe-ui](https://github.com/frappe/frappe-ui) (MIT).
