import math
import unittest

from measure.penn_ayr import measure


ROOFR_AREA = 2133


class PennAyrCorrectionTest(unittest.TestCase):
    def test_corrected_area_matches_roofr_without_blanket_multiplier(self):
        result = measure(4)
        # Old report was 1,793 sqft. A blanket 2133/1793 multiplier is rejected.
        self.assertGreater(result["area_sqft"], 2000)
        self.assertLess(abs(result["area_sqft"] - ROOFR_AREA), 40)
        self.assertEqual(result["pitch"], "4/12")
        self.assertEqual(result["facets"], 6)

    def test_west_wing_lengthens_rakes_and_does_not_use_old_area(self):
        result = measure(4)
        self.assertGreater(result["rakes_ft"], 85)
        self.assertNotEqual(result["area_sqft"], 1793)
        # Plan area must come from the expanded outline, not 1793 * k.
        self.assertAlmostEqual(result["plan_sqft"], 2028, delta=8)

    def test_five_twelve_would_overshoot_after_outline_fix(self):
        four = measure(4)["area_sqft"]
        five = measure(5)["area_sqft"]
        self.assertGreater(five, four)
        self.assertLess(abs(four - ROOFR_AREA), abs(five - ROOFR_AREA))


if __name__ == "__main__":
    unittest.main()
