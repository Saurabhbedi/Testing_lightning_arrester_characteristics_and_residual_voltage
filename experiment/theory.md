### Theory

#### 1. Introduction to Lightning Arresters
A **Lightning Arrester (Surge Arrester)** is a protective high-voltage device connected between an energized phase conductor and earth to protect power transformers, circuit breakers, and substation insulation from transient overvoltages caused by lightning strokes and switching surges.

Modern gapless arresters use sintered **Zinc Oxide (ZnO)** varistor blocks exhibiting a strongly non-linear Voltage–Current (V–I) relationship:

$$I = k \cdot V^{\alpha}$$

where:
- $I$ = Discharge surge current through the arrester (kA)
- $V$ = Terminal voltage across the arrester (kV)
- $k$ = Constant dependent on varistor geometry
- $\alpha$ = Non-linearity exponent (typically $20 \le \alpha \le 50$ for ZnO)

Under normal operating AC voltage, the arrester acts nearly as an open circuit (leakage current in microamperes). When a high-voltage surge arrives, its resistance drops by several orders of magnitude, diverting kiloamperes of current safely to ground while clamping the terminal voltage to a safe level called the **Residual Voltage ($V_r$)**.

#### 2. Residual Voltage & IEC 60099-4 Standards
According to **IEC 60099-4**, the **Residual Voltage ($V_r$)** is the peak voltage that appears across the terminals of an arrester during the passage of discharge current. Key impulse waveforms include:
- **8/20 μs Waveform (IEC Standard):** Standard lightning discharge current with $8\,\mu\text{s}$ front time and $20\,\mu\text{s}$ time to half-value.
- **4/10 μs Waveform (High Current):** Steep-front, high-amplitude impulse generating ~10% higher residual voltage.
- **30/60 μs Waveform (Long Duration):** Switching/long-duration surge producing lower residual voltage (~0.88× nominal).

#### 3. Insulation Coordination & BIL Protection Margin
For reliable substation protection, the arrester's residual voltage must remain well below the equipment's **Basic Impulse Insulation Level (BIL)**. In this virtual lab, an observation passes insulation coordination verification when:

$$V_r < 0.80 \times \text{BIL}$$

ensuring at least a **20% protective safety margin** between the clamped surge voltage and the insulation withstand level.

| System Voltage ($V_s$) | Rated Voltage ($U_r$) | MCOV | Nominal $V_r$ @ 10 kA | System BIL | 80% PASS Limit |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 11 kV | 9 kV | 7.2 kV | 29.5 kV | 75 kV | 60.0 kV |
| 33 kV | 30 kV | 24.0 kV | 88.0 kV | 170 kV | 136.0 kV |
| 66 kV | 60 kV | 48.0 kV | 172.0 kV | 325 kV | 260.0 kV |
| 110 kV | 96 kV | 77.0 kV | 288.0 kV | 550 kV | 440.0 kV |
