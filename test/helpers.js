// Helpers for the specs: make the browser look as if it's in another zone, using its own
// zone data, and control what the Intl API tells detect().

var RealDateTimeFormat = Intl.DateTimeFormat;


// Minutes east of UTC in a zone at a moment, e.g. -300 for New York in winter.

function offsetIn(zone, date){

	var format = new RealDateTimeFormat('en-US', {
		timeZone: zone,
		hourCycle: 'h23',
		year: 'numeric', month: 'numeric', day: 'numeric',
		hour: 'numeric', minute: 'numeric', second: 'numeric'
	});

	var parts = {};
	format.formatToParts(date).forEach(function(part){
		parts[part.type] = part.value;
	});

	var local = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
	return Math.round((local - date.getTime()) / 60000);
}


// Make every Date use the offsets of clock.zone: a zone ID, or a fixed number of minutes
// east of UTC. clock.asked collects the moments that were asked about.

function fakeClock(){

	var clock = {
		zone: 'UTC',
		asked: []
	};

	spyOn(Date.prototype, 'getTimezoneOffset').and.callFake(function(){
		clock.asked.push(this.getTime());
		var offset = typeof clock.zone == 'number' ? clock.zone : offsetIn(clock.zone, this);
		return -offset;
	});

	return clock;
}


// Make the Intl API report a zone, or no zone at all for undefined.

function intlReports(zone){

	spyOn(Intl, 'DateTimeFormat').and.returnValue({
		resolvedOptions: function(){
			return zone === undefined ? {} : {timeZone: zone};
		}
	});
}
