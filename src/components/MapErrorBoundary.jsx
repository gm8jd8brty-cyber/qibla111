import { Component } from "react";
import StateNotice from "@/components/StateNotice";

// يمسك أي خطأ أثناء رسم الخريطة ويعرض حالة "تعذر تحميل الخريطة"
export default class MapErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-qibla-bg p-4">
          <StateNotice state="map_error" onRetry={() => this.setState({ failed: false })} />
        </div>
      );
    }
    return this.props.children;
  }
}