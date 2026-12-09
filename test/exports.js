describe("Loading as a module", function(){

	// The library exports TimezoneDetector to CommonJS (Node, bundlers) and AMD loaders, or
	// else as a browser global. Karma loads it as a global, so these run the same script
	// again with a module system's names in scope.

	function loadWith(names){

		var script = document.querySelector('script[src*="/lib/lib_timezones"]');
		var xhr = new XMLHttpRequest();
		xhr.open('GET', script.src, false);
		xhr.send();

		var keys = Object.keys(names);
		var run = Function.apply(null, keys.concat([xhr.responseText]));
		run.apply(null, keys.map(function(k){ return names[k]; }));
	}


	it("exports to CommonJS module.exports", function(){

		var module = {exports: {}};
		loadWith({exports: module.exports, module: module, define: undefined});

		expect(typeof module.exports).toBe('function');
		expect(module.exports.TimezoneDetector).toBe(module.exports);
		expect(new module.exports().getList()).toEqual(timezones_list());
	});

	it("exports to CommonJS exports", function(){

		var exports = {};
		loadWith({exports: exports, module: undefined, define: undefined});

		expect(typeof exports.TimezoneDetector).toBe('function');
	});

	it("defines an AMD module", function(){

		var factory;
		var define = function(f){ factory = f; };
		define.amd = {};
		loadWith({exports: undefined, module: undefined, define: define});

		var Detector = factory();
		expect(new Detector().getList()).toEqual(timezones_list());
	});

	it("sets a global otherwise", function(){

		expect(typeof window.TimezoneDetector).toBe('function');
	});
});
