# ICS Generator CLI Tool

A simple command-line tool to convert JSON event data into ICS (iCalendar) files for importing into calendar applications.

## Usage

```bash
node index.js <events-file.json> [output-file.ics]
```

Or make it executable:

```bash
chmod +x index.js
./index.js events-example.json calendar.ics
```

## Event Format

Events should be provided as a JSON array with the following structure:

```json
[
  {
    "title": "Event Title",
    "start": "2025-12-10T10:00:00",
    "end": "2025-12-10T11:00:00",
    "description": "Optional description",
    "location": "Optional location"
  }
]
```

### Required Fields
- `title`: Event name
- `start`: Start date/time in ISO 8601 format

### Optional Fields
- `end`: End date/time (defaults to 1 hour after start if not provided)
- `description`: Event description
- `location`: Event location

## Example

```bash
# Generate calendar.ics from events-example.json
node index.js events-example.json

# Generate custom-calendar.ics from my-events.json
node index.js my-events.json custom-calendar.ics
```

## Date Format

Dates should be in ISO 8601 format:
- `2025-12-10T10:00:00` - Local time
- `2025-12-10T10:00:00Z` - UTC time
- `2025-12-10T10:00:00-05:00` - With timezone offset

The tool converts all times to UTC in the generated ICS file.

## Output

The tool generates a standard ICS file that can be imported into:
- Google Calendar
- Apple Calendar
- Outlook
- Most other calendar applications

## Installation

To use as a global command:

```bash
npm install -g .
ics-gen events.json output.ics
```
