// <Chart> bileşeninin adası: ECharts'ı ekrana yaklaşınca yükler, site renkleri ve yazı tipiyle çizer.
// Yalnızca kayıtlı türler paketlenir (aşağıda). Tekerlekle yakınlaştıran dataZoom "inside" bilerek yok:
// sayfa kaydırmasını yakalar (scroll-jacking). Uzun seriler için alttaki "slider" kullanılır.
import { useEffect, useRef } from 'preact/hooks';
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart, ScatterChart } from 'echarts/charts';
import {
  AriaComponent,
  DataZoomSliderComponent,
  DatasetComponent,
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  TooltipComponent,
} from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import type { EChartsCoreOption } from 'echarts/core';
import { onThemeChange, prefersReducedMotion, readTheme, type Theme } from './viewer';

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  ScatterChart,
  AriaComponent,
  DataZoomSliderComponent,
  DatasetComponent,
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  TooltipComponent,
  SVGRenderer,
]);

/** tokens.css'ten ECharts teması. Seriler yalnızca mevcut site renklerini kullanır (PLAN §2: az renk). */
function themeFrom(t: Theme, font: string, mono: string) {
  const axis = {
    axisLine: { lineStyle: { color: t.rule } },
    axisTick: { lineStyle: { color: t.rule } },
    axisLabel: { color: t.muted, fontFamily: mono },
    splitLine: { lineStyle: { color: t.rule } },
    nameTextStyle: { color: t.muted },
  };
  return {
    color: [t.accent, t.text, t.muted, t.rule],
    backgroundColor: 'transparent',
    textStyle: { color: t.text, fontFamily: font },
    categoryAxis: { ...axis, splitLine: { show: false } },
    valueAxis: axis,
    timeAxis: axis,
    logAxis: axis,
    legend: { textStyle: { color: t.text } },
    tooltip: {
      backgroundColor: t.surface,
      borderColor: t.rule,
      textStyle: { color: t.text, fontFamily: font },
    },
    dataZoom: {
      borderColor: t.rule,
      textStyle: { color: t.muted },
      handleStyle: { color: t.surface, borderColor: t.muted },
      moveHandleStyle: { color: t.rule },
      fillerColor: 'transparent',
      dataBackground: { lineStyle: { color: t.muted }, areaStyle: { color: t.rule } },
      selectedDataBackground: { lineStyle: { color: t.accent }, areaStyle: { color: t.rule } },
    },
    line: { symbolSize: 5 },
  };
}

interface Props {
  option: EChartsCoreOption;
  label: string;
}

export default function ChartIsland({ option, label }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const root = el.closest<HTMLElement>('[data-chart]')!;
    const status = root.querySelector<HTMLElement>('[data-chart-status]')!;
    const css = getComputedStyle(root);
    const font = css.getPropertyValue('--font-sans').trim();
    const mono = css.getPropertyValue('--font-mono').trim();
    const reduced = prefersReducedMotion();

    let chart: echarts.ECharts;
    try {
      chart = echarts.init(el, themeFrom(readTheme(root), font, mono), { renderer: 'svg' });
      chart.setOption({
        // Giriş hareketi kısa ve sitenin süresinde; azaltılmış harekette hiç yok.
        animation: !reduced,
        animationDuration: 300,
        animationDurationUpdate: 200,
        animationEasing: 'cubicOut',
        aria: { enabled: true, label: { description: label } },
        grid: { left: 8, right: 16, top: 32, bottom: 8, containLabel: true },
        tooltip: { trigger: 'axis', confine: true },
        ...option,
      });
      status.hidden = true;
    } catch (error) {
      status.textContent = status.dataset.error ?? '';
      console.error(error);
      return;
    }

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    const offTheme = onThemeChange(() => {
      if (!root.isConnected) return; // sayfa geçişinde ada ayrılırken
      chart.setTheme(themeFrom(readTheme(root), font, mono));
    });
    return () => {
      ro.disconnect();
      offTheme();
      chart.dispose();
    };
  }, []);

  return <div ref={ref} style={{ width: '100%', height: '100%' }} />;
}
