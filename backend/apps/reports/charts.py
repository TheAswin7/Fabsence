import io

import matplotlib
matplotlib.use('Agg')  # headless — no display server available on the server
import matplotlib.pyplot as plt


def build_trend_figure(labels, series, title="Attendance Trend"):
    """Renders a bar+line combo of attendance % over time as a matplotlib
    Figure. `labels` are x-axis categories (e.g. month names), `series` are
    the matching attendance percentages (0-100)."""
    fig, ax = plt.subplots(figsize=(8, 4), dpi=120)

    bar_color = '#93C5FD'
    line_color = '#2563EB'

    ax.bar(labels, series, color=bar_color, width=0.55, zorder=2)
    ax.plot(labels, series, color=line_color, marker='o', linewidth=2, zorder=3)

    for i, value in enumerate(series):
        ax.annotate(f"{value:.0f}%", (i, value), textcoords="offset points",
                    xytext=(0, 6), ha='center', fontsize=8, color='#1F2937')

    ax.set_ylim(0, 100)
    ax.set_ylabel('Attendance %')
    ax.set_title(title, fontsize=12, fontweight='bold', color='#1F2937')
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.grid(axis='y', color='#E5E7EB', linewidth=0.8, zorder=1)
    fig.tight_layout()

    return fig


def figure_to_png_bytes(fig):
    buffer = io.BytesIO()
    fig.savefig(buffer, format='png')
    plt.close(fig)
    buffer.seek(0)
    return buffer.getvalue()
