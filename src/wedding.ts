/** Single source of truth for the wedding details (used by the invitation and /admin). */
export const wedding = {
  bride: {
    firstName: "Ruchini",
    otherNames: "Madhushani",
    father: "Mr. Thilak Dharmasiri",
    mother: "Mrs. Deepa Renuka",
  },
  groom: {
    firstName: "Avishka",
    otherNames: "Ravindu Dushmantha",
    father: "Mr. Shantha Kumara",
    mother: "Mrs. Ajantha Pushpakumari",
  },
  // Sri Lanka time, so the countdown is right for guests abroad too.
  startsAt: "2027-01-15T09:00:00+05:30",
  dateLabel: "2027.01.15",
  dayLabel: "Friday",
  year: "2027",
  startTime: "09:00 AM",
  endTime: "04:00 PM",
  poruwaTime: "09:15 AM",
  venue: {
    name: "Kavindu Hotel",
    street: "Kadanegedara Road",
    town: "Weralugama",
    // Exact Google Maps listing. Searching just "Kavindu Hotel" can find a different
    // hotel in Dummalasuriya, so keep the full name and address here.
    mapsListing:
      "Kavindu Grand Banquet Hall and Family Restaurant, Weralugama, Kandanegedara Road, Kuliyapitiya 60200",
  },
  /** e.g. "January 5th". Leave empty to show no deadline. */
  rsvpDeadline: "",
};

/**
 * Google Apps Script web app URL (ends in /exec).
 * Deploy Code.ts from the wedding's Google Sheet and paste the URL here.
 */
export const SCRIPT_URL: string =
  "https://script.google.com/macros/s/AKfycby7bsDxYCqfx0xmeo_n3ndBuI4ZnQ6YBO4rOvY7A8IWX2MVB2msn6cZacDyDa4DesUqUg/exec";

const venueQuery = encodeURIComponent(wedding.venue.mapsListing);
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${venueQuery}`;
export const mapsEmbed = `https://www.google.com/maps?q=${venueQuery}&z=15&output=embed`;
