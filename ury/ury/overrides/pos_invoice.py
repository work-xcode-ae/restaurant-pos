import frappe
from frappe.utils import flt

from erpnext.accounts.doctype.pos_invoice.pos_invoice import POSInvoice


class URYPOSInvoice(POSInvoice):
    def calculate_taxes_and_totals(self):
        super().calculate_taxes_and_totals()
        apply_split_rounding(self)


def apply_split_rounding(doc):
    """Use the rounded total assigned when the bill was split.

    ERPNext recalculates totals on every save, so the assigned total is stored on
    the invoice. It only holds for the grand total it was assigned for: once items
    or discounts change, the standard rounding applies again.
    """
    assigned_total = flt(doc.get("custom_split_rounded_total"))
    if not assigned_total or doc.is_rounded_total_disabled():
        return

    precision = doc.precision("grand_total")
    if flt(doc.grand_total, precision) != flt(doc.get("custom_split_grand_total"), precision):
        return

    doc.rounded_total = flt(assigned_total, doc.precision("rounded_total"))
    doc.rounding_adjustment = flt(
        doc.rounded_total - doc.grand_total, doc.precision("rounding_adjustment")
    )
    for field in ("rounded_total", "rounding_adjustment"):
        base_field = f"base_{field}"
        doc.set(
            base_field,
            flt(doc.get(field) * flt(doc.conversion_rate), doc.precision(base_field)),
        )


def assign_split_rounding(original_total, source, new_invoice):
    """Make the rounded totals of two split bills add up to the original total.

    Each bill is rounded on its own, so together they can be one rounding unit
    (e.g. AED 1) above or below the original. That unit goes to the bill whose
    exact total is closest to the next unit in that direction.
    """
    bills = (source, new_invoice)
    for bill in bills:
        bill.custom_split_rounded_total = 0
        bill.custom_split_grand_total = 0
        bill.calculate_taxes_and_totals()

    if not flt(original_total) or any(not flt(bill.rounded_total) for bill in bills):
        return

    unit = flt(
        frappe.db.get_value(
            "Currency", source.currency, "smallest_currency_fraction_value", cache=True
        )
    ) or 1.0
    precision = source.precision("rounded_total")
    difference = flt(original_total - sum(bill.rounded_total for bill in bills), precision)

    # Anything other than one unit is a real change in the total, not lost rounding.
    if abs(difference) != flt(unit, precision):
        return

    # Positive when the bill was rounded down, negative when it was rounded up.
    def rounded_off(bill):
        return flt(bill.grand_total - bill.rounded_total, precision)

    bill = max(bills, key=rounded_off) if difference > 0 else min(bills, key=rounded_off)
    assigned_total = flt(bill.rounded_total + difference, precision)
    if assigned_total <= 0:
        return

    bill.custom_split_rounded_total = assigned_total
    bill.custom_split_grand_total = bill.grand_total
    apply_split_rounding(bill)
