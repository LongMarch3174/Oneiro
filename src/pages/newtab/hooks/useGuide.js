import { useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

export function useGuide() {
  useEffect(() => {
    const steps = [];
    if (localStorage.getItem("firstRun") !== "0") {
      steps.push(
        {
          element: ".tone-picker",
          popover: {
            title: "切换传统色",
            description: "点击色名换色，打开色板可直接选色，点击景名切换背景。刷新时自动换景。",
            side: "bottom",
          },
        },
        {
          element: "#poem-author-container",
          popover: {
            title: "查询诗词详情",
            description: "点击这行文字，可以跳转搜索引擎查看这首诗词的详细信息及出处。",
            side: "top",
            align: "center",
          },
        }
      );
    }

    if (steps.length > 0) {
      const driverObj = driver({
        popoverOffset: 10,
        showProgress: true,
        progressText: "第{{current}}步，共{{total}}步",
        nextBtnText: "继续 →",
        prevBtnText: "← 上一步",
        doneBtnText: "完成",
        onDestroyStarted: () => {
          if (!driverObj.hasNextStep() || confirm("强制关闭引导？后续将不再提示。")) {
            driverObj.destroy();
            localStorage.setItem("firstRun", "0");
            // 清理遗留的不必要的配置项
            localStorage.removeItem("update1voice");
          }
        },
        steps: steps,
      });
      driverObj.drive();
    }
  }, []);
} 