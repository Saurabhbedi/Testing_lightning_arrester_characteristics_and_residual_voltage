### Procedure

1. **Inspect the 3D Virtual High-Voltage Lab Room:**
   - Open the **Simulation** tab to enter the 3D High-Voltage Testing Bay.
   - Drag with the mouse to orbit around the apparatus and scroll to zoom in/out. Click **VIEW** to cycle through 5 preset camera perspectives (3/4 view, front, right, left, top-down).
   - Identify all laboratory components: High-Voltage Test Transformer, Impulse Surge Generator, Lightning Arrester specimen (center), Capacitive Voltage Divider, Oscilloscope, Grounding Busbar, Control Desk, and Safety Rope Barrier.

2. **Configure Test Parameters:**
   - Select **System Voltage** (`11 kV`, `33 kV`, `66 kV`, or `110 kV`).
   - Choose **Arrester Type** (`Porcelain Housing (Class 1)` or `Polymer Housing (Class 2)`) and observe the 3D specimen dynamically update on the insulated test bench.
   - Select **Nominal Discharge Current** (`1 kA`, `2.5 kA`, `5 kA`, `10 kA`, `20 kA`, or `40 kA`).
   - Select **Impulse Waveform** (`8/20 μs`, `4/10 μs`, or `30/60 μs`).

3. **Execute the Impulse Surge Test:**
   - Click **▶ RUN TEST**. Observe the warning strobe light and animated electric discharge arc across the lightning arrester while the status reads `TESTING`.
   - After 3.6 seconds, read **Discharge Current**, **Residual Voltage ($V_r$)**, **Protection Level (BIL)**, and **TEST STATUS (`PASS`/`FAIL`)** on the Digital Measurement System display.

4. **Record Multiple Observations & Plot V–I Curve:**
   - Click **➕ ADD** to record the reading into the **Observation Table**.
   - Repeat steps 2–4 for increasing discharge currents (e.g., `1 kA`, `5 kA`, `10 kA`, `20 kA`, `40 kA`) while keeping System Voltage constant. Watch the **V–I Characteristic Curve** automatically update on the same screen.

5. **Reset or Print Report:**
   - Click **🖨 PRINT REPORT** to generate a clean printable summary containing the Observation Table and V–I Characteristic Curve.
   - Click **↺ RESET** at any time to clear all observations and reset the 3D camera.
