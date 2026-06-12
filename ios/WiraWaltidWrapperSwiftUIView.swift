import SwiftUI
import ExpoModulesCore
import ExpoUI

final class WiraWaltidWrapperSwiftUIViewProps: UIBaseViewProps {
  @Field var title: String = ""
}

struct WiraWaltidWrapperSwiftUIView: ExpoSwiftUI.View {
  @ObservedObject public var props: WiraWaltidWrapperSwiftUIViewProps

  var body: some View {
    VStack {
      Text(props.title)
        .font(.headline)
      Children()
    }
  }
}
