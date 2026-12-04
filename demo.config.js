const config = {
  address: "0.0.0.0",
  port: 8080,
  ipWhitelist: [],
  language: "en",
  locale: "en-US",
  logLevel: ["INFO", "LOG", "WARN", "ERROR", "DEBUG"],
  timeFormat: 24,
  units: "metric",
  modules: [
    {
      module: "clock",
      position: "top_left"
    },
    {
      module: "MMM-Config",
      position: "top_right",
      config: {
        showQR: false,
        force_update: true,
        restart: "none",
        ModuleSortOrder: "date",
        AdditionalInstancePort: 9000,
        debug: false
      }
    },
    {
      module: "MMM-Buttons",
      position: "bottom_right",
      config: {
        buttons: [],
        debugLimit: 5
      }
    }
  ]
};

/** ************* DO NOT EDIT THE LINE BELOW ***************/
if (typeof module !== "undefined") {
  module.exports = config;
}
