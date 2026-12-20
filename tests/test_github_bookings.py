import datetime as dt
import importlib.util
import os
import unittest
from unittest.mock import patch

with patch.dict(os.environ, {"GITHUB_REPOSITORY": "example/repo", "GITHUB_TOKEN": "test",
                             "OWNER_EMAIL": "owner@example.com"}, clear=False):
    spec = importlib.util.spec_from_file_location("bookings", "scripts/process-bookings.py")
    bookings = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bookings)


class BookingTests(unittest.TestCase):
    def test_parse_and_validate(self):
        date = dt.datetime.now(bookings.ZONE).date() + dt.timedelta(days=3)
        while date.weekday() >= 5:
            date += dt.timedelta(days=1)
        slot = bookings.parse(f"Portfolio booking | {date} | 10:15 | 30")
        self.assertTrue(bookings.valid(slot))
        self.assertEqual(slot[1] - slot[0], dt.timedelta(minutes=30))
        self.assertFalse(bookings.valid(bookings.parse(f"Portfolio booking | {date} | 10:16 | 30")))
        self.assertIsNone(bookings.parse("Portfolio booking | 9999-12-31 | 23:59 | 60"))
        self.assertIsNone(bookings.parse("unrelated issue"))

    def test_missing_secret_stops_processing(self):
        with patch.object(bookings, "PASSWORD", ""), patch.object(bookings, "api") as api:
            with self.assertRaises(RuntimeError):
                bookings.main()
            api.assert_not_called()


if __name__ == "__main__":
    unittest.main()
