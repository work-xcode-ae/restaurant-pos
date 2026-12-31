from unittest.mock import patch

import frappe
from frappe.tests.utils import FrappeTestCase
from frappe.utils import flt, rounded

from ury.ury.overrides.pos_invoice import apply_split_rounding, assign_split_rounding


class FakeBill(frappe._dict):
    """Rounds the way ERPNext does when a currency has no smallest fraction."""

    def __init__(self, grand_total, disabled=False):
        super().__init__(
            grand_total=grand_total, currency="AED", conversion_rate=1.0, disabled=disabled
        )
        self.calculate_taxes_and_totals()

    def precision(self, fieldname):
        return 2

    def set(self, key, value):
        self[key] = value

    def is_rounded_total_disabled(self):
        return self.disabled

    def calculate_taxes_and_totals(self):
        self.rounded_total = 0 if self.disabled else rounded(self.grand_total)
        self.rounding_adjustment = flt(self.rounded_total - self.grand_total, 2)
        apply_split_rounding(self)


@patch("ury.ury.overrides.pos_invoice.frappe.db.get_value", return_value=0)
class TestSplitRounding(FrappeTestCase):
    def split(self, original_total, source_total, new_total, **kwargs):
        source, new = FakeBill(source_total, **kwargs), FakeBill(new_total, **kwargs)
        assign_split_rounding(original_total, source, new)
        return source, new

    def test_lost_unit_goes_to_bill_rounded_down_most(self, _):
        source, new = self.split(97, 52.5, 44.1)
        self.assertEqual((source.rounded_total, new.rounded_total), (53, 44))
        self.assertEqual(source.rounding_adjustment, 0.5)

    def test_extra_unit_is_removed_from_bill_rounded_up_most(self, _):
        source, new = self.split(97, 52.6, 44.7)
        self.assertEqual((source.rounded_total, new.rounded_total), (52, 45))

    def test_assigned_total_survives_recalculation(self, _):
        source, _new = self.split(97, 52.5, 44.1)
        source.calculate_taxes_and_totals()
        self.assertEqual(source.rounded_total, 53)

    def test_standard_rounding_returns_when_grand_total_changes(self, _):
        source, _new = self.split(97, 52.5, 44.1)
        source.grand_total = 47.25
        source.calculate_taxes_and_totals()
        self.assertEqual(source.rounded_total, 47)

    def test_matching_totals_are_left_alone(self, _):
        source, new = self.split(97, 53.0, 44.0)
        self.assertFalse(source.custom_split_rounded_total or new.custom_split_rounded_total)

    def test_real_change_in_total_is_not_hidden(self, _):
        source, new = self.split(87, 52.5, 44.1)
        self.assertEqual((source.rounded_total, new.rounded_total), (52, 44))

    def test_disabled_rounding_is_left_alone(self, _):
        source, new = self.split(0, 52.5, 44.1, disabled=True)
        self.assertEqual((source.rounded_total, new.rounded_total), (0, 0))
