### Theory

#### 1. Introduction to Metal Oxide (ZnO) Lightning Arresters
A **Lightning Arrester (Surge Arrester)** is a high-voltage protective device connected in shunt (parallel) between an energized phase conductor and earth, positioned close to power transformers and substation switchgear. Its role is to safeguard equipment insulation against transient overvoltages caused by atmospheric lightning strokes and switching surges.

Modern gapless surge arresters use sintered **Zinc Oxide (ZnO)** ceramic varistor blocks. The microstructure consists of conductive ZnO grains separated by thin doped grain boundaries (Schottky barriers), yielding a strongly non-linear Voltage–Current (V–I) relationship:

$$I = k \cdot V^{\alpha}$$

where:
- $I$ = Surge discharge current through the arrester (kA)
- $V$ = Clamped voltage across the arrester terminals (kV)
- $k$ = Geometry and material constant
- $\alpha$ = Non-linearity exponent ($20 \le \alpha \le 50$ for ZnO, compared to $\alpha \approx 4\text{–}6$ for older SiC arresters)

Under normal continuous AC operating voltage (**MCOV**), the arrester exhibits very high impedance ($>1\,\text{M}\Omega$), drawing only microamperes of leakage current. When a steep lightning surge arrives, the arrester transitions rapidly to low impedance, diverting kiloamperes safely to earth while clamping the terminal voltage to a safe level known as the **Residual Voltage ($V_r$)**.

---

#### 2. Porcelain (Class 1) vs. Polymer (Class 2) Housings
- **Porcelain Housing (Class 1):** Traditional glazed ceramic weather sheds with high mechanical rigidity and long service life.
- **Polymer Housing (Class 2):** Silicone-rubber composite sheds offering lightweight installation, superior hydrophobic pollution resistance, and shatter-proof safety under severe fault currents.

---

#### 3. Residual Voltage & IEC 60099-4 Impulse Waveforms
According to **IEC 60099-4**, the **Residual Voltage ($V_r$)** is the peak voltage appearing across the arrester terminals during discharge current flow:
- **8/20 μs Waveform (IEC Standard):** Standard lightning discharge wave ($T_1 = 8\,\mu\text{s}$ front time, $T_2 = 20\,\mu\text{s}$ time to half-value).
- **4/10 μs Waveform (High Current):** Steep-front, high-amplitude impulse producing ~10% higher $V_r$ ($1.10\times$ nominal) due to faster $di/dt$ and turn-on dynamics.
- **30/60 μs Waveform (Long Duration):** Switching/long-duration surge producing lower $V_r$ ($0.88\times$ nominal).

---

#### 4. Insulation Coordination & Protective Margin
For reliable substation protection, the arrester's residual voltage must stay well below the protected equipment's **Basic Impulse Insulation Level (BIL)**. In this virtual laboratory, insulation coordination passes when:

$$V_r < 0.80 \times \text{BIL}$$

ensuring at least a **20% protective safety margin** ($\text{Margin} = \text{BIL} - V_r$). Furthermore, grounding leads must be kept short and straight so inductive voltage drop $L \cdot (di/dt)$ does not degrade protection.

| System Voltage ($V_s$) | Rated Voltage ($U_r$) | MCOV | Nominal $V_r$ @ 10 kA | System BIL | 80% PASS Limit |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 11 kV | 9 kV | 7.2 kV | 29.5 kV | 75 kV | 60.0 kV |
| 33 kV | 30 kV | 24.0 kV | 88.0 kV | 170 kV | 136.0 kV |
| 66 kV | 60 kV | 48.0 kV | 172.0 kV | 325 kV | 260.0 kV |
| 110 kV | 96 kV | 77.0 kV | 288.0 kV | 550 kV | 440.0 kV |
