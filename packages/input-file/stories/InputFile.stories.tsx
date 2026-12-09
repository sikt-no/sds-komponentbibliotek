import preview from "../../../apps/storybook/.storybook/preview";
import { Popover } from "../../popover/index";
import { InputFile, InputFileProps, FileList, FileListItem } from "../index";

const meta = preview.type<{ args: InputFileProps }>().meta({
  title: "SDS/Components/InputFile",
  component: InputFile,
  subcomponents: { FileList, FileListItem },
});

export const Default = meta.story({
  args: {
    label: "Label",
    "aria-label": "Label",
    helpText: "Helpful text",
    placeholder: "Drop file here,",
    placeholderBridge: "or",
    triggerText: "Open file explorer",
    onValueChange: (value) => {
      console.log(value);
    },
    accept: ".doc,.docx,image/png,image/jpg",
    capture: undefined,
    multiple: true,
  },
  render: (args) => (
    <InputFile {...args}>
      <FileList figCaption="Attachments (2)">
        <FileListItem
          fileSize={1466607}
          removeActionProps={{
            label: "Remove FileName.jpg",
            onClick: () => {
              console.log("action");
            },
          }}
        >
          <Popover target="Image preview">FileName.jpg</Popover>
        </FileListItem>
        <FileListItem
          progressProps={{
            label: "Loading FileNameVeeeeeeeeeeeeeeeeeeeeeeeeeeeeeryLong.pdf",
            value: 54,
          }}
          loading
        >
          FileNameVeeeeeeeeeeeeeeeeeeeeeeeeeeeeeryLong.pdf
        </FileListItem>
      </FileList>
    </InputFile>
  ),
});

export const WithError = meta.story({
  args: {
    ...Default.input.args,
    helpText: "Helpful text",
    errorText: "Error: Message",
  },
  render: (args) => (
    <InputFile triggerText="Open file explorer" {...args}>
      <FileList figCaption="Attachments (1)">
        <FileListItem
          fileSize={1466607}
          removeActionProps={{
            label: "Remove FileName.jpg",
            onClick: () => {
              console.log("action");
            },
          }}
        >
          <Popover target="Image preview">FileName.jpg</Popover>
        </FileListItem>
        <FileListItem
          fileSize={1000}
          removeActionProps={{
            label: "Remove FileName.jpg",
            onClick: () => {
              console.log("action");
            },
          }}
          errorText={args.errorText}
        >
          FileName.pdf
        </FileListItem>
      </FileList>
    </InputFile>
  ),
});
