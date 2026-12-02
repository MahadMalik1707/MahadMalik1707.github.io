// TEST 1: Live graph of what the photoresistor sees while the laser blinks.
// View it with Tools > Serial Plotter at 115200 baud.

// Time between points on the graph. Each step along the x-axis = PLOT_SAMPLE_MS ms.
// Don't go below 5: printing each point takes about 3 ms.
const unsigned long PLOT_SAMPLE_MS = 10;

// How long the laser stays on, then off. If the sensor line never flattens out
// before the laser switches again, make this bigger.
const unsigned long PLOT_HALF_PERIOD_MS = 300;

unsigned long plotLastSample;
unsigned long plotLastToggle;
bool plotLaserOn;

void startPlot() {
  plotLastSample = millis();
  plotLastToggle = millis();
  plotLaserOn = false;
  digitalWrite(LASER, LOW);
}

void plotStep() {
  unsigned long now = millis();

  // Flip the laser every PLOT_HALF_PERIOD_MS
  if (now - plotLastToggle >= PLOT_HALF_PERIOD_MS) {
    plotLastToggle = now;
    plotLaserOn = !plotLaserOn;
    digitalWrite(LASER, plotLaserOn);
  }

  // Send one point to the plotter every PLOT_SAMPLE_MS
  if (now - plotLastSample >= PLOT_SAMPLE_MS) {
    plotLastSample = now;
    int reading = analogRead(LDR);

    // "label:value" pairs become separate named lines on the plotter.
    // The laser line jumps between 0 and 1023, which also keeps the
    // graph's scale fixed so it doesn't jump around.
    Serial.print("laser:");
    Serial.print(plotLaserOn ? 1023 : 0);
    Serial.print(",sensor:");
    Serial.println(reading);
  }
}
