describe("Detection from date offsets", function(){

	// When the Intl API doesn't give a zone we can use, detect() works out the zone from
	// the UTC offsets on a few probe dates, looked up in a map built by build/lib.php.

	var clock;

	beforeEach(function(){
		clock = fakeClock();
		intlReports(undefined);
	});


	it("finds common zones", function(){

		var zones = [
			'America/New_York', 'America/Chicago', 'America/Denver', 'America/Phoenix',
			'America/Los_Angeles', 'Europe/London', 'Asia/Tokyo', 'Australia/Adelaide',
		];

		zones.forEach(function(zone){
			clock.zone = zone;
			var found = new TimezoneDetector().detect();
			expect(found.zoneId).toBe(zone);
			expect(found.method).toBe('date_probe');
		});
	});


	it("finds a zone with the same offsets for every choice", function(){

		// Where choices share every offset (Paris and Amsterdam, say), the map holds the
		// default one, so check the offsets match rather than the IDs.

		var mismatches = [];
		var list = timezones_list();

		list.forEach(function(row){

			clock.zone = row[1];
			clock.asked = [];
			var found = new TimezoneDetector().detect();

			var same = found.method == 'date_probe' && clock.asked.every(function(t){
				var date = new Date(t);
				return offsetIn(found.zoneId, date) == offsetIn(row[1], date);
			});

			if (!same) mismatches.push(row[1]+' -> '+found.zoneId+' ('+found.method+')');
		});

		expect(clock.asked.length).toBeGreaterThan(0);
		expect(mismatches).toEqual([]);
	});
});
