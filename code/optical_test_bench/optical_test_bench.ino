// OPTICAL DATA LINK - VERSION 1 TEST BENCH
//
// One program with four tests. Open the Serial Monitor at 115200 baud,
// type a number and press Enter:
//   1 = live graph (then open Tools > Serial Plotter)
//   2 = measure response times
//   3 = bit-rate sweep (finds your baseline, takes about 90 s)
//   4 = rotary encoder demo
//   0 = stop and show the menu again
//
// Wiring: laser S -> D3, photoresistor S -> A0,
//         rotary encoder CLK -> D2, DT -> D4, SW -> D5, + -> + rail, GND -> - rail.
//
// Each test lives in its own tab. This main tab holds the menu and the
// things all the tests share. The Arduino IDE joins the tabs into one
// program when it compiles, so only this tab has setup() and loop().

const int LASER = 13;     // laser module S pin
const int LDR = A0;      // photoresistor module S pin
const int ENC_CLK = 2;   // rotary encoder CLK pin
const int ENC_DT = 4;    // rotary encoder DT pin
const int ENC_SW = 5;    // rotary encoder SW pin (pressing the knob)

int onLevel;    // settled reading with the laser on
int offLevel;   // settled reading with the laser off

// Bit time for the potentiometer demo (test 4). Starts at 20 ms.
// Test 3 changes it to double the fastest error-free bit time it finds.
unsigned long demoBitTimeUs = 100000;

int mode = 0;   // which test is running (0 = none)


// ---------- Shared helpers ----------

// Average 16 readings to smooth out noise
int readAverage() {
  long sum = 0;
  for (int i = 0; i < 16; i++) {
    sum += analogRead(LDR);
  }
  return sum / 16;
}

// Hold the laser on, then off, for 1 second each and record the settled readings.
// Leaves the laser OFF. Returns false if on and off are too close to tell apart.
bool calibrate() {
  digitalWrite(LASER, HIGH);
  delay(1000);
  onLevel = readAverage();
  digitalWrite(LASER, LOW);
  delay(1000);
  offLevel = readAverage();

  if (abs(onLevel - offLevel) < 30) {
    Serial.println("On and off readings are too close. Check the aim and the light shield.");
    return false;
  }
  return true;
}

// A reading closer to the "on" level counts as a 1, closer to "off" counts as a 0
bool readBit() {
  int v = analogRead(LDR);
  return abs(v - onLevel) < abs(v - offLevel);
}

// True if the user typed anything other than Enter or a space
bool stopRequested() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c != '\n' && c != '\r' && c != ' ') return true;
  }
  return false;
}


// ---------- Menu ----------

void showMenu() {
  digitalWrite(LASER, LOW);
  mode = 0;
  Serial.println();
  Serial.println("Type a number and press Enter:");
  Serial.println("  1 = live graph (then open Tools > Serial Plotter)");
  Serial.println("  2 = measure response times");
  Serial.println("  3 = bit-rate sweep (about 90 s)");
  Serial.println("  4 = rotary encoder demo");
  Serial.println("  5 = send a text message");
  Serial.println("  0 = stop");
}

void startTest(int number) {
  digitalWrite(LASER, LOW);
  mode = number;

  if (number == 1) {
    startPlot();
  } else if (number == 2) {
    Serial.println("Measuring response times. Type 0 to stop.");
  } else if (number == 3) {
    runSweep();      // runs once, then back to the menu
    showMenu();
  } else if (number == 4) {
    startEncoderDemo();
  } else if (number == 5) {
    startMessage();
  }
}


// ---------- Main program ----------

void setup() {
  Serial.begin(115200);
  pinMode(LASER, OUTPUT);

  // INPUT_PULLUP keeps each encoder pin HIGH until the encoder pulls it LOW
  pinMode(ENC_CLK, INPUT_PULLUP);
  pinMode(ENC_DT, INPUT_PULLUP);
  pinMode(ENC_SW, INPUT_PULLUP);

  showMenu();
}

void loop() {
  if (mode == 5) {       // test 5 reads whole lines of text, not menu numbers
    messageStep();
    return;
  }
  // Check for a menu choice
  if (Serial.available()) {
    char c = Serial.read();
    if (c >= '1' && c <= '5') {
      startTest(c - '0');
    } else if (c != '\n' && c != '\r' && c != ' ') {
      showMenu();    // 0 or any other key stops the current test
    }
  }

  // Keep the current test running
  if (mode == 1) plotStep();
  else if (mode == 2) responseRound();
  else if (mode == 4) encoderFrame();
}
