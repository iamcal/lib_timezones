describe("Simple", function(){

	it("detects something", function(){

		var guess = timezones_guess();

		expect(typeof guess).toBe("string");
	});

	it("maps an old zone name to the new one", function(){

		expect(timezones_get_canonical("Asia/Katmandu")).toBe("Asia/Kathmandu");
	});
});

