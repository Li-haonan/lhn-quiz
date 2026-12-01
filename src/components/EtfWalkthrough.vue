<script setup lang="ts">
import { ref, watch } from 'vue'

const storageKey = 'etf-walkthrough-v1'
function readDecision() {
  try {
    return localStorage.getItem(storageKey) ?? ''
  } catch {
    return ''
  }
}
const decision = ref(readDecision())
const revealed = ref(false)
watch(decision, (value) => {
  try {
    localStorage.setItem(storageKey, value)
  } catch {
    // The exercise also works in memory when browser storage is unavailable.
  }
})
</script>

<template>
  <section class="casebook">
    <h2>第 0 课 · 跟完一个模拟交易日</h2>
    <p>
      北京时间 10:30，你打算买 1,000 份跟踪美国股票的 ETF。行情页显示溢价
      6%。从当前能成交的价格开始，逐步判断这笔交易。
    </p>
    <details>
      <summary>第一步 · 你能买到的价格是多少？</summary>
      <p>
        最近一笔成交 1.060 元。卖一 1.060 元有 300 份，卖二 1.065 元有 900 份。你用 1.065
        元限价买入。先在纸上写出两档各成交多少。
      </p>
      <details>
        <summary>核对成交流水</summary>
        <p>
          假定盘口静止，先用 318 元买到 300 份，再用 745.50 元买到 700 份。共花 1,063.50 元，均价
          1.0635 元。如果限价改为 1.060 元，此刻只能买到 300 份。
        </p>
      </details>
    </details>
    <details>
      <summary>第二步 · 屏幕上的 6% 从哪里来？</summary>
      <p>
        页面以最近成交 1.060 除以旧参考净值
        1.000。美国现货市场尚未开盘。假设根据汇率与指数代理数据，你估出的每份价值区间是 1.015 至
        1.045 元。用自己的买入均价分别除以这两个数，再减一。
      </p>
      <details>
        <summary>核对估值</summary>
        <p>
          算得约 4.78% 和
          1.77%。同一张买单，仅更换合理估值就可能跨过你的交易门槛。下一次遇到类似报价，把参考值的日期与盘口时间一起记下来。
        </p>
      </details>
    </details>
    <details>
      <summary>第三步 · 谁能赚到这笔价差？</summary>
      <p>
        当日申购暂停。甲有 1,000
        份库存，可以立即卖出。乙只有现金。分别画出两人的份额和现金变化，想一想谁能同时按估值取得同量份额。
      </p>
      <details>
        <summary>核对交易路径</summary>
        <p>
          甲可以把原有份额卖给场内买家，但补回份额的价格仍然未知。乙买入后承担价格下跌风险。两人此时都无法通过申购按估算成本补齐卖出腿。盘口给出了数量，挂单者的身份仍然未知。
        </p>
      </details>
    </details>
    <details>
      <summary>第四步 · 留下你的判断，再看收盘</summary>
      <p>
        模拟计划规定，只要估值区间内有一种口径让买入溢价超过
        3%，就跳过。写下你的决定、证据，以及哪项变化会让你重新考虑。
      </p>
      <textarea
        v-model="decision"
        rows="3"
        aria-label="我的模拟交易判断"
        placeholder="我决定……，因为……；如果……，我会重新评估。"
      />
      <button class="btn btn-outline" @click="revealed = !revealed">
        {{ revealed ? '收起收盘行情' : '揭晓收盘行情' }}
      </button>
      <p v-if="revealed">
        收盘买一为 1.080 元，深度足够。若上午买入并在此卖出，扣除模拟双边费用 10 元，可赚 6.50
        元。但上午的压力估值给出 4.78%
        溢价，触发了你写下的跳过条件。复盘时分别记下执行结果和错过的收益。现在把卖二改成 1.080
        元，重新走一遍四步，看你的决定会怎样变化。
      </p>
    </details>
  </section>
</template>

<style scoped>
.casebook {
  margin: 1rem 0 1.5rem;
  padding: 1rem;
  border: 1px solid currentColor;
  border-radius: 12px;
}
.casebook h2 {
  font-size: 1.15rem;
}
.casebook p {
  line-height: 1.75;
  margin: 0.65rem 0;
}
.casebook details {
  padding: 0.55rem 0;
}
.casebook details details {
  padding-left: 0.9rem;
}
.casebook summary {
  cursor: pointer;
  font-weight: 600;
}
.casebook textarea {
  display: block;
  width: 100%;
  margin: 0.6rem 0;
  padding: 0.5rem;
  font: inherit;
}
</style>
