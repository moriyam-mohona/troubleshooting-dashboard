import type { ThemeConfig } from "antd";

const theme: ThemeConfig = {
  token: {
    colorPrimary: "#1B772B",
    colorLink: "#1B772B",
    colorLinkHover: "#2BB143",

    fontFamily: "Arial, Helvetica, sans-serif",
    fontSize: 14,

    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,

    colorBgBase: "#ffffff",
    colorTextBase: "#1e293b",
    colorBgContainer: "#ffffff",
    colorBgLayout: "#F3FAFF",
    colorBgElevated: "#ffffff",

    colorSuccess: "#10b981",
    colorWarning: "#f59e0b",
    colorError: "#ef4444",
    colorInfo: "#1B772B",

    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
    boxShadowSecondary: "0 2px 10px rgba(0, 0, 0, 0.04)",
  },
  components: {
    Button: {
      colorPrimary: "#1B772B",
      colorPrimaryHover: "#2BB143",
      colorPrimaryActive: "#13531E",
      borderRadius: 8,
      controlHeight: 44,
      fontWeight: 600,
    },
    Menu: {
      colorItemBgSelected: "rgba(27, 119, 43, 0.08)",
      colorItemTextSelected: "#1B772B",
      colorItemTextHover: "#1B772B",
      colorItemBgHover: "rgba(27, 119, 43, 0.04)",
      itemBorderRadius: 8,
    },
    Layout: {
      headerBg: "#ffffff",
      siderBg: "#ffffff",
      bodyBg: "#F3FAFF",
      footerBg: "#F3FAFF",
    },
    Input: {
      borderRadius: 8,
      controlHeight: 44,
      colorBgContainer: "#ffffff",
      colorText: "#1e293b",
      colorTextPlaceholder: "rgba(30, 41, 59, 0.45)",
      colorBorder: "#cbd5e1",
      activeBorderColor: "#1B772B",
      hoverBorderColor: "#2BB143",
      activeShadow: "none",
    },
    Select: {
      borderRadius: 8,
      controlHeight: 44,
      colorBgContainer: "#ffffff",
      selectorBg: "#ffffff",
      colorText: "#1e293b",
      colorTextPlaceholder: "rgba(30, 41, 59, 0.45)",
      colorTextQuaternary: "rgba(30, 41, 59, 0.45)",
      colorBorder: "#cbd5e1",
      activeBorderColor: "#1B772B",
      hoverBorderColor: "#2BB143",
      colorIcon: "rgba(30, 41, 59, 0.45)",
      colorIconHover: "#1e293b",
      optionSelectedBg: "rgba(27, 119, 43, 0.08)",
      optionSelectedColor: "#1B772B",
      optionActiveBg: "rgba(27, 119, 43, 0.04)",
      multipleItemBg: "#f1f5f9",
      colorFillTertiary: "#ffffff",
      colorFillSecondary: "#ffffff",
    },
    Card: {
      borderRadius: 12,
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
    },
    Typography: {
      fontFamilyCode: "Arial, Helvetica, sans-serif",
    },
  },
};

export default theme;