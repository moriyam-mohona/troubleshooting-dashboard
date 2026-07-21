import type { ThemeConfig } from "antd";

const theme: ThemeConfig = {
  token: {
    colorPrimary: "#2686C3",
    colorLink: "#2686C3",
    colorLinkHover: "#4fa8e2",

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
    colorInfo: "#2686C3",

    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
    boxShadowSecondary: "0 2px 10px rgba(0, 0, 0, 0.04)",
  },
  components: {
    Button: {
      colorPrimary: "#2686C3",
      colorPrimaryHover: "#4fa8e2",
      colorPrimaryActive: "#1c689b",
      borderRadius: 8,
      controlHeight: 44,
      fontWeight: 600,
    },
    Menu: {
      colorItemBgSelected: "rgba(38, 134, 195, 0.08)",
      colorItemTextSelected: "#2686C3",
      colorItemTextHover: "#2686C3",
      colorItemBgHover: "rgba(38, 134, 195, 0.04)",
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
      activeBorderColor: "#2686C3",
      hoverBorderColor: "#4fa8e2",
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
      activeBorderColor: "#2686C3",
      hoverBorderColor: "#4fa8e2",
      colorIcon: "rgba(30, 41, 59, 0.45)",
      colorIconHover: "#1e293b",
      optionSelectedBg: "rgba(38, 134, 195, 0.08)",
      optionSelectedColor: "#2686C3",
      optionActiveBg: "rgba(38, 134, 195, 0.04)",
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