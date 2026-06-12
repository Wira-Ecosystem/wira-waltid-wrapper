import ExpoModulesCore
import ExpoUI

public class WiraWaltidWrapperModule: Module {
  public func definition() -> ModuleDefinition {
    Name("WiraWaltidWrapper")

    Events("onChange")

    Constant("PI") {
      Double.pi
    }

    Function("hello") {
      return "Hello world! 👋"
    }

    AsyncFunction("setValueAsync") { (value: String) in
      self.sendEvent("onChange", [
        "value": value
      ])
    }

    View(WiraWaltidWrapperView.self) {
      Events("onTap")
    }

    Class(WiraWaltidWrapperModuleSharedObject.self) {
      Constructor { () -> WiraWaltidWrapperModuleSharedObject in
        return WiraWaltidWrapperModuleSharedObject()
      }

      Property("count") { (ref: WiraWaltidWrapperModuleSharedObject) -> Int in
        return ref.count
      }
      .set { (ref: WiraWaltidWrapperModuleSharedObject, count: Int) in
        ref.count = count
      }
    }

    ExpoUIView(WiraWaltidWrapperSwiftUIView.self)

    OnCreate {
      ViewModifierRegistry.register("wiraWaltidWrapperSwiftUIModifier") { params, appContext, _ in
        return try WiraWaltidWrapperSwiftUIModifier(from: params, appContext: appContext)
      }
    }

    OnDestroy {
      ViewModifierRegistry.unregister("wiraWaltidWrapperSwiftUIModifier")
    }
  }
}
