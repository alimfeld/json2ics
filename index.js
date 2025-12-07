#!/usr/bin/env node

import fs from 'fs';

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('Usage: ics-gen <events-file.json> [output-file.ics]');
  console.log('\nGenerates an ICS calendar file from a JSON events file.');
  console.log('\nExample events.json format:');
  console.log(JSON.stringify([
    {
      title: "Team Meeting",
      start: "2025-12-10T10:00:00",
      end: "2025-12-10T11:00:00",
      description: "Weekly team sync",
      location: "Conference Room A"
    }
  ], null, 2));
  process.exit(1);
}

const inputFile = args[0];
const outputFile = args[1] || 'calendar.ics';

// Read and parse events file
let events;
try {
  const fileContent = fs.readFileSync(inputFile, 'utf8');
  events = JSON.parse(fileContent);
} catch (error) {
  console.error(`Error reading events file: ${error.message}`);
  process.exit(1);
}

// Validate events
if (!Array.isArray(events)) {
  console.error('Events file must contain an array of events');
  process.exit(1);
}

// Generate ICS file
const icsContent = generateICS(events);

// Write ICS file
try {
  fs.writeFileSync(outputFile, icsContent, 'utf8');
  console.log(`Successfully generated ${outputFile} with ${events.length} event(s)`);
} catch (error) {
  console.error(`Error writing ICS file: ${error.message}`);
  process.exit(1);
}

function generateICS(events) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ICS Generator//EN',
    'CALSCALE:GREGORIAN'
  ];

  events.forEach((event, index) => {
    const vevent = createVEvent(event, index);
    lines.push(...vevent);
  });

  lines.push('END:VCALENDAR');
  
  // ICS files should use CRLF line endings
  return lines.join('\r\n') + '\r\n';
}

function createVEvent(event, index) {
  if (!event.title || !event.start) {
    throw new Error(`Event at index ${index} missing required fields (title, start)`);
  }

  const lines = ['BEGIN:VEVENT'];
  
  // Generate a unique ID
  const uid = `event-${Date.now()}-${index}@ics-generator`;
  lines.push(`UID:${uid}`);
  
  // Add timestamp
  const now = formatDate(new Date());
  lines.push(`DTSTAMP:${now}`);
  
  // Add start time
  const dtstart = formatDate(new Date(event.start));
  lines.push(`DTSTART:${dtstart}`);
  
  // Add end time (if provided, otherwise default to 1 hour after start)
  let dtend;
  if (event.end) {
    dtend = formatDate(new Date(event.end));
  } else {
    const endTime = new Date(event.start);
    endTime.setHours(endTime.getHours() + 1);
    dtend = formatDate(endTime);
  }
  lines.push(`DTEND:${dtend}`);
  
  // Add summary (title)
  lines.push(`SUMMARY:${escapeText(event.title)}`);
  
  // Add optional fields
  if (event.description) {
    lines.push(`DESCRIPTION:${escapeText(event.description)}`);
  }
  
  if (event.location) {
    lines.push(`LOCATION:${escapeText(event.location)}`);
  }
  
  lines.push('END:VEVENT');
  
  return lines;
}

function formatDate(date) {
  // Format: YYYYMMDDTHHmmssZ
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const seconds = String(date.getUTCSeconds()).padStart(2, '0');
  
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

function escapeText(text) {
  // Escape special characters according to RFC 5545
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}
