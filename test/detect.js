describe("Detection", function(){

	var clock;

	beforeEach(function(){
		clock = fakeClock();
	});


	it("uses a choice the Intl API names", function(){

		intlReports('Europe/London');
		var found = new TimezoneDetector().detect();
		expect(found.zoneId).toBe('Europe/London');
		expect(found.method).toBe('intlapi_exact');
		expect(found.intl.zoneId).toBe('Europe/London');
	});

	it("maps a zone from the Intl API through the manual map", function(){

		intlReports('Europe/Kyiv');
		var found = new TimezoneDetector().detect();
		expect(found.zoneId).toBe('Europe/Helsinki');
		expect(found.method).toBe('intl_api_manual');
	});

	it("maps a zone from the Intl API through the automatic map", function(){

		intlReports('US/Eastern');
		var found = new TimezoneDetector().detect();
		expect(found.zoneId).toBe('America/New_York');
		expect(found.method).toBe('intl_api_equivalent');
	});

	it("probes the offsets when the Intl API names a zone it doesn't know", function(){

		intlReports('Fake/Zone');
		clock.zone = 'America/Chicago';
		var found = new TimezoneDetector().detect();
		expect(found.zoneId).toBe('America/Chicago');
		expect(found.method).toBe('date_probe');
		expect(found.probe.fullKey.indexOf(found.probe.probeKey)).toBe(0);
	});

	it("probes the offsets when the Intl API names no zone", function(){

		intlReports(undefined);
		clock.zone = 'Asia/Tokyo';
		var found = new TimezoneDetector().detect();
		expect(found.zoneId).toBe('Asia/Tokyo');
		expect(found.method).toBe('date_probe');
	});

	it("gives up on offsets it doesn't know", function(){

		intlReports(undefined);
		clock.zone = 17;
		var found = new TimezoneDetector().detect();
		expect(found.zoneId).toBe('America/Los_Angeles');
		expect(found.method).toBe('gave_up');
		expect(found.probe.zoneId).toBe(null);
		expect(found.probe.fullKey).toMatch(/^17(:17)+$/);
	});

	it("uses the default it's given when it gives up", function(){

		intlReports(undefined);
		clock.zone = 17;
		var found = new TimezoneDetector().detect({'default': 'Europe/Paris'});
		expect(found.zoneId).toBe('Europe/Paris');
		expect(found.method).toBe('default');
		expect(timezones_guess('Europe/Paris')).toBe('Europe/Paris');
	});

	it("prefers what it detects to the default", function(){

		intlReports('Asia/Tokyo');
		expect(timezones_guess('Europe/Paris')).toBe('Asia/Tokyo');
	});

	it("returns the detected zone from timezones_guess()", function(){

		intlReports('Europe/Kyiv');
		expect(timezones_guess()).toBe('Europe/Helsinki');
	});
});


describe("Asking the Intl API", function(){

	// detect() reports what it found in .intl; each step can be missing in old browsers

	var realIntl = window.Intl;

	afterEach(function(){
		window.Intl = realIntl;
	});

	function ask(){
		return new TimezoneDetector().detect().intl;
	}

	it("copes with no Intl", function(){

		window.Intl = undefined;
		expect(ask()).toEqual({zoneId: null, hasIntl: false, hasDateTime: false, hasOptions: false});
	});

	it("copes with no Intl.DateTimeFormat", function(){

		window.Intl = {};
		expect(ask()).toEqual({zoneId: null, hasIntl: true, hasDateTime: false, hasOptions: false});
	});

	it("copes with Intl.DateTimeFormat() returning nothing", function(){

		window.Intl = {DateTimeFormat: function(){}};
		expect(ask()).toEqual({zoneId: null, hasIntl: true, hasDateTime: false, hasOptions: false});
	});

	it("copes with no resolvedOptions()", function(){

		window.Intl = {DateTimeFormat: function(){ return {}; }};
		expect(ask()).toEqual({zoneId: null, hasIntl: true, hasDateTime: true, hasOptions: false});
	});

	it("copes with Intl.DateTimeFormat() throwing", function(){

		window.Intl = {DateTimeFormat: function(){ throw new Error('no'); }};
		expect(ask()).toEqual({zoneId: null, hasIntl: true, hasDateTime: false, hasOptions: false});
	});

	it("reads the zone from resolvedOptions()", function(){

		window.Intl = {DateTimeFormat: function(){
			return {resolvedOptions: function(){ return {timeZone: 'Asia/Tokyo'}; }};
		}};
		expect(ask()).toEqual({zoneId: 'Asia/Tokyo', hasIntl: true, hasDateTime: true, hasOptions: true});
	});
});
