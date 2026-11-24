# regenerates the graphs for the baron/mime blog post:
#   img/blog-balatro-retriggers.png  — required (1+X)(2+Y) vs kings Z
#   img/blog-balatro-score-curve.png — total score vs total exponent n
# model:
#   S(L,X,Y,Z) = (10L+5) * L * 1.5^(Z(1+X)(2+Y))
#   solved for the exponent: (1+X)(2+Y) = log_1.5( T / ((10L+5)L) ) / Z
import math

import matplotlib.pyplot as plt
import numpy as np

L = 10
T = 2.7e179

base = (10 * L + 5) * L  # chips * mult before the x-mult, = 1050 at L=10
k = math.log(T / base) / math.log(1.5)  # total exponent needed, ~1002

# site palette (css/style.css)
BG = "#fdf8ff"
BORDER = "#9966cc"
LINE = "#8855cc"
PINK = "#ee66bb"
TEXT = "#1e0d33"
MUTED = "#7755aa"

plt.rcParams.update({
    "font.family": "monospace",
    "figure.facecolor": BG,
    "axes.facecolor": BG,
    "axes.edgecolor": BORDER,
    "axes.linewidth": 1.5,
    "axes.labelcolor": MUTED,
    "xtick.color": MUTED,
    "ytick.color": MUTED,
    "grid.color": BORDER,
    "grid.alpha": 0.25,
    "grid.linewidth": 0.8,
    "savefig.facecolor": BG,
})


def styled_axes(ax, title):
    ax.set_title(title, color=TEXT, fontsize=11)
    ax.grid(True)


# ── plot 1: required (1+X)(2+Y) vs Z ─────────────────
z = np.arange(1, 21)
required = k / z

fig, ax = plt.subplots(figsize=(8, 5), dpi=120)
ax.plot(z, required, color=LINE, linewidth=2, zorder=3,
        label=r"$(1+X)(2+Y) = \log_{1.5}(T/1050)\,/\,Z \approx 1002/Z$")
ax.scatter(z, required, color=PINK, s=28, zorder=4)

for zi in (1, 2, 5, 10, 20):
    ax.annotate(f"{k / zi:.0f}", (zi, k / zi),
                textcoords="offset points", xytext=(8, 8),
                color=MUTED, fontsize=9)

styled_axes(ax, "required (1+X)(2+Y) vs number of red seal kings\n"
                "L = 10, target score T = 2.7e179")
ax.set_xlabel("number of red seal steel kings in hand (Z)")
ax.set_ylabel("(1+X)(2+Y) required")
ax.set_xticks(z)
ax.tick_params(labelsize=8)
ax.legend(fontsize=8, labelcolor=MUTED, facecolor=BG, edgecolor=BORDER)

fig.tight_layout()
fig.savefig("img/blog-balatro-retriggers.png")

# ── plot 2: score vs total exponent n = Z(1+X)(2+Y) ──
n = np.linspace(0, 1200, 500)
# log10(S) = log10(base) + n*log10(1.5), computed in log space (S overflows floats)
log10_S = math.log10(base) + n * math.log10(1.5)

fig2, ax2 = plt.subplots(figsize=(8, 5), dpi=120)
ax2.plot(n, log10_S, color=LINE, linewidth=2, zorder=3,
         label=r"$S = 1050 \cdot 1.5^{\,n}$")
ax2.axhline(math.log10(T), color=PINK, linewidth=1.5, linestyle="--", zorder=2,
            label=r"target $T = 2.7\times10^{179}$")
ax2.axvline(k, color=PINK, linewidth=1.5, linestyle=":", zorder=2)
ax2.scatter([k], [math.log10(T)], color=PINK, s=45, zorder=4)
ax2.annotate(f"n ≈ {k:.0f}", (k, math.log10(T)),
             textcoords="offset points", xytext=(-70, 10),
             color=TEXT, fontsize=10)

styled_axes(ax2, "total score vs total exponent n = Z(1+X)(2+Y)\nL = 10")
ax2.set_xlabel("total exponent n = Z(1+X)(2+Y)")
ax2.set_ylabel("score (powers of 10)")
yticks = np.arange(0, 301, 50)
ax2.set_ylim(0, 300)
ax2.set_yticks(yticks)
ax2.set_yticklabels([f"1e{int(t)}" for t in yticks])
ax2.tick_params(labelsize=8)
ax2.legend(fontsize=8, labelcolor=MUTED, facecolor=BG, edgecolor=BORDER, loc="lower right")

fig2.tight_layout()
fig2.savefig("img/blog-balatro-score-curve.png")

print(f"total exponent k = {k:.1f}")
print("saved img/blog-balatro-retriggers.png")
print("saved img/blog-balatro-score-curve.png")
