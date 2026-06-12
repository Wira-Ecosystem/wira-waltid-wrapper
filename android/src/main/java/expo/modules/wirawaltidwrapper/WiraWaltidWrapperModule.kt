package expo.modules.wirawaltidwrapper

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.ui.ExpoUIView
import expo.modules.kotlin.records.recordFromMap
import expo.modules.ui.ModifierRegistry

class WiraWaltidWrapperModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("WiraWaltidWrapper")

    Events("onChange")

    Constant("PI") {
      Math.PI
    }

    Function("hello") {
      "Hello world! 👋"
    }

    AsyncFunction("setValueAsync") { value: String ->
      sendEvent("onChange", mapOf(
        "value" to value
      ))
    }

    View(WiraWaltidWrapperView::class) {
      // Defines an event that the view can send to JavaScript.
      Events("onTap")
    }

    Class(WiraWaltidWrapperModuleSharedObject::class) {
      Constructor {
        val instance = WiraWaltidWrapperModuleSharedObject(appContext)
        return@Constructor instance
      }

      Property("count")
        .get { ref: WiraWaltidWrapperModuleSharedObject ->
          ref.count
        }
        .set { ref: WiraWaltidWrapperModuleSharedObject, count: Int ->
          ref.count = count
        }
    }

    ExpoUIView<WiraWaltidWrapperComposeViewProps>("WiraWaltidWrapperComposeView") {
      Content { props ->
        WiraWaltidWrapperComposeViewContent(props)
      }
    }

    OnCreate {
      ModifierRegistry.register("wiraWaltidWrapperComposeModifier") { params, _, _, _ ->
        recordFromMap<WiraWaltidWrapperComposeModifierParams>(params).toModifier()
      }
    }
  }
}
