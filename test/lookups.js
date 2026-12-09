describe("The list of choices", function(){

	it("has a label and an ID for each choice", function(){

		var list = timezones_list();
		expect(list.length).toBeGreaterThanOrEqual(100);

		var ids = {};
		list.forEach(function(row){
			expect(row.length).toBe(2);
			expect(row[0]).toMatch(/^\(UTC[+-]?[0-9:]*\) ./);
			expect(row[1]).toMatch(/^[A-Za-z_]+\/[A-Za-z_\/-]+$/);
			expect(ids[row[1]]).toBeUndefined();
			ids[row[1]] = true;
		});
	});

	it("is the same from a TimezoneDetector", function(){

		expect(new TimezoneDetector().getList()).toEqual(timezones_list());
	});
});


describe("Canonical zones", function(){

	it("keeps a choice", function(){

		expect(timezones_get_canonical('Europe/London')).toBe('Europe/London');
	});

	it("uses the manual map", function(){

		expect(timezones_get_canonical('America/Guatemala')).toBe('America/Belize');
	});

	it("uses the automatic map", function(){

		expect(timezones_get_canonical('US/Eastern')).toBe('America/New_York');
	});

	it("returns the default for a zone it doesn't know", function(){

		expect(timezones_get_canonical('Fake/Zone', 'Europe/London')).toBe('Europe/London');
		expect(timezones_get_canonical('Fake/Zone')).toBeUndefined();
	});

	it("maps old and equivalent names to choices", function(){

		var choices = {};
		timezones_list().forEach(function(row){ choices[row[1]] = true; });

		var zones = ['Africa/Abidjan', 'America/Indianapolis', 'Asia/Saigon', 'Asia/Calcutta', 'Australia/NSW', 'Egypt'];
		zones.forEach(function(zone){
			expect(choices[timezones_get_canonical(zone)]).toBe(true);
		});
	});
});
