import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react'

import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Image,
  Terminal,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react'

import {
  request,
  adminMutation,
  adminUpload,
  ApiError,
} from './api'

import type { AdminArticle } from './types'

import './article-steps.css'

interface StepCommand {
  id: string
  step_id: string
  title: string | null
  command_type: string
  command_text: string
  description: string | null
  requires_admin: number | string
  sort_order: number | string
}

interface StepImage {
  id: string
  step_id: string
  file_name: string
  caption: string | null
  url: string
  sort_order: number | string
}

interface ArticleStep {
  id: string
  article_id: string
  step_order: number | string
  title: string
  description: string
  expected_result: string | null
  failure_action: string | null
  warning_message: string | null
  commands: StepCommand[]
  images: StepImage[]
}

interface Props {
  article: AdminArticle
  onClose: () => void
  onChanged: () => Promise<void>
  onUnauthorized: (error: unknown) => void
}

const STEPS_API =
  '/api/admin/steps/index.php'

const COMMANDS_API =
  '/api/admin/commands/index.php'

const IMAGES_API =
  '/api/admin/images/index.php'

function getError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred'
}

export default function ArticleSteps({
  article,
  onClose,
  onChanged,
  onUnauthorized,
}: Props) {

  const [steps, setSteps] =
    useState<ArticleStep[]>([])

  const [selectedId, setSelectedId] =
    useState<string | null>(null)

  const [stepMode, setStepMode] =
    useState<'new' | 'edit' | null>(null)

  const [commandEditor, setCommandEditor] =
    useState<StepCommand | 'new' | null>(null)

  const [loading, setLoading] =
    useState(true)

  const [busy, setBusy] =
    useState(false)

  const [error, setError] =
    useState('')

  const [message, setMessage] =
    useState('')

  const [preview, setPreview] =
    useState(false)

  const previewRef =
    useRef<HTMLDivElement>(null)

  const selected = steps.find(
    step => step.id === selectedId
  )

  const editingStep =
    stepMode === 'edit'
      ? selected
      : undefined

  const editingCommand =
    commandEditor !== 'new'
      ? commandEditor
      : null

  /**
   * Lấy danh sách Steps
   */
  async function loadSteps(
    preferredId?: string
  ) {
    const result = await request<ArticleStep[]>(
      `${STEPS_API}?article_id=${encodeURIComponent(article.id)}`
    )

    setSteps(result)

    setSelectedId(current => {
      const target = preferredId || current

      if (result.some(step => step.id === target)) {
        return target
      }

      return result[0]?.id || null
    })
  }

  function handleError(err: unknown) {
    setError(getError(err))

    if (
      err instanceof ApiError &&
      err.status === 401
    ) {
      onUnauthorized(err)
    }
  }

  useEffect(() => {
    setLoading(true)

    loadSteps()
      .catch(handleError)
      .finally(() => setLoading(false))
  }, [article.id])

  /**
   * Xử lý các thao tác ghi dữ liệu
   */
  async function run(
    action: () => Promise<string | void>,
    successMessage: string
  ) {
    if (busy) return

    setBusy(true)
    setError('')
    setMessage('')

    let preferredId: string | undefined

    try {
      const result = await action()

      if (typeof result === 'string') {
        preferredId = result
      }

      setMessage(successMessage)

    } catch (err) {
      handleError(err)

      if (
        err instanceof ApiError &&
        err.status === 401
      ) {
        setBusy(false)
        return
      }
    }

    try {
      await loadSteps(preferredId)
      await onChanged()

    } catch (err) {
      handleError(err)

    } finally {
      setBusy(false)
    }
  }

  function selectStep(id: string) {
    setSelectedId(id)
    setStepMode(null)
    setCommandEditor(null)
    setError('')
    setMessage('')
  }

  /**
   * Tạo hoặc sửa Step
   */
  function saveStep(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    const form = new FormData(
      event.currentTarget
    )

    const body = {
      article_id: article.id,
      ...Object.fromEntries(form.entries()),
    }

    const editId =
      stepMode === 'edit'
        ? selected?.id
        : undefined

    void run(async () => {
      const result = await adminMutation<ArticleStep>(
        STEPS_API +
          (editId
            ? `?id=${encodeURIComponent(editId)}`
            : ''),
        editId ? 'PUT' : 'POST',
        body
      )

      setStepMode(null)

      return result.id

    }, 'Step saved successfully')
  }

  /**
   * Tạo hoặc sửa Command
   */
  function saveCommand(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (!selected) return

    const form = new FormData(
      event.currentTarget
    )

    const body = {
      ...Object.fromEntries(form.entries()),
      step_id: selected.id,
      requires_admin: form.has('requires_admin')
        ? 1
        : 0,
    }

    const editId = editingCommand?.id

    void run(async () => {
      await adminMutation(
        COMMANDS_API +
          (editId
            ? `?id=${encodeURIComponent(editId)}`
            : ''),
        editId ? 'PUT' : 'POST',
        body
      )

      setCommandEditor(null)

    }, 'Command saved successfully')
  }

  /**
   * Xóa Command
   */
  function deleteCommand(id: string) {
    if (!window.confirm('Delete this command?')) {
      return
    }

    void run(async () => {
      await adminMutation(
        `${COMMANDS_API}?id=${encodeURIComponent(id)}`,
        'DELETE'
      )

      setCommandEditor(null)

    }, 'Command deleted')
  }

  /**
   * Upload nhiều hình ảnh
   */
  function uploadImages(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (!selected) return

    const formElement = event.currentTarget

    const form = new FormData(formElement)

    const files = form
      .getAll('images')
      .filter(
        (value): value is File =>
          value instanceof File &&
          value.size > 0
      )

    if (!files.length) {
      setError('Please select an image')
      return
    }

    if (
      files.some(
        file => file.size > 5 * 1024 * 1024
      )
    ) {
      setError('Each image must be 5MB or smaller')
      return
    }

    const caption = String(
      form.get('caption') || ''
    )

    const nextOrder =
      Math.max(
        0,
        ...selected.images.map(
          image => Number(image.sort_order)
        )
      ) + 1

    void run(async () => {
      let uploaded = 0

      for (const file of files) {
        const uploadData = new FormData()

        uploadData.append(
          'step_id',
          selected.id
        )

        uploadData.append('image', file)

        uploadData.append(
          'caption',
          caption
        )

        uploadData.append(
          'sort_order',
          String(nextOrder + uploaded)
        )

        try {
          await adminUpload(
            IMAGES_API,
            uploadData
          )

          uploaded++

        } catch (err) {
          if (
            err instanceof ApiError &&
            err.status === 401
          ) {
            throw err
          }

          throw new Error(
            `${uploaded}/${files.length} images uploaded. ` +
            `Failed: ${file.name}. ${getError(err)}`
          )
        }
      }

      formElement.reset()

    }, 'Images uploaded successfully')
  }

  /**
   * Chỉnh sửa thông tin Image
   */
  function updateImage(
    event: FormEvent<HTMLFormElement>,
    imageId: string
  ) {
    event.preventDefault()

    const form = new FormData(
      event.currentTarget
    )

    void run(async () => {
      await adminMutation(
        `${IMAGES_API}?id=${encodeURIComponent(imageId)}`,
        'PUT',
        Object.fromEntries(form.entries())
      )

    }, 'Image updated')
  }

  /**
   * Xóa Image
   */
  function deleteImage(id: string) {
    if (!window.confirm('Delete this image?')) {
      return
    }

    void run(async () => {
      const result = await adminMutation<{
        deleted: boolean
        file_removed: boolean
      }>(
        `${IMAGES_API}?id=${encodeURIComponent(id)}`,
        'DELETE'
      )

      if (!result.file_removed) {
        throw new Error(
          'Image record deleted, but server file cleanup is required.'
        )
      }

    }, 'Image deleted')
  }

  const nextStepOrder =
    Math.max(
      0,
      ...steps.map(step => Number(step.step_order))
    ) + 1

  function movePreview(direction: number) {
    const rail = previewRef.current

    if (rail) {
      rail.scrollBy({
        left: direction * rail.clientWidth,
        behavior: 'smooth',
      })
    }
  }

  return (
    <section className="steps-manager">

      {/* Header */}

      <header className="steps-header">

        <button
          className="admin-icon-button"
          disabled={busy}
          onClick={onClose}
          aria-label="Back to articles"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="steps-heading">
          <small>{article.article_code}</small>
          <h2>{article.title}</h2>
        </div>

        <button
          className="admin-secondary"
          onClick={() => setPreview(!preview)}
        >
          <Smartphone size={18} />
          {preview ? 'Close Preview' : 'Preview'}
        </button>

      </header>

      {error && (
        <div className="admin-alert error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="admin-alert success">
          {message}
        </div>
      )}

      {/* Mobile Preview */}

      {preview && (
        <section className="steps-preview">

          <div className="steps-preview-header">

            <button
              className="admin-icon-button"
              onClick={() => movePreview(-1)}
              aria-label="Previous preview step"
            >
              <ChevronLeft />
            </button>

            <strong>Mobile Preview</strong>

            <button
              className="admin-icon-button"
              onClick={() => movePreview(1)}
              aria-label="Next preview step"
            >
              <ChevronRight />
            </button>

          </div>

          <div
            className="steps-preview-rail"
            ref={previewRef}
          >
            {steps.map((step, index) => (
              <article
                className="steps-preview-card"
                key={step.id}
              >

                <span className="steps-count">
                  Step {index + 1} / {steps.length}
                </span>

                <h2>{step.title}</h2>

                <div className="steps-description">
                  {step.description}
                </div>

                {step.images.map(image => (
                  <figure key={image.id}>
                    <img
                      src={image.url}
                      alt={image.caption || step.title}
                      loading="lazy"
                    />

                    {image.caption && (
                      <figcaption>
                        {image.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}

                {step.commands.map(command => (
                  <div
                    className="steps-code"
                    key={command.id}
                  >
                    <small>{command.title}</small>
                    <pre>{command.command_text}</pre>
                  </div>
                ))}

                {step.expected_result && (
                  <div className="steps-result">
                    <strong>Expected result</strong>
                    <p>{step.expected_result}</p>
                  </div>
                )}

                {step.failure_action && (
                  <div className="steps-warning">
                    <strong>If unsuccessful</strong>
                    <p>{step.failure_action}</p>
                  </div>
                )}

                {step.warning_message && (
                  <div className="steps-warning">
                    <strong>Warning</strong>
                    <p>{step.warning_message}</p>
                  </div>
                )}

              </article>
            ))}
          </div>

          {!steps.length && (
            <p>No steps to preview.</p>
          )}

        </section>
      )}

      <div className="steps-layout">

        {/* Step List */}

        <aside className="steps-list">

          <div className="steps-section-title">
            <h3>Steps ({steps.length})</h3>

            <button
              className="admin-primary"
              disabled={busy}
              onClick={() => {
                setStepMode('new')
                setCommandEditor(null)
              }}
            >
              <Plus size={17} />
              Add
            </button>
          </div>

          {loading && <p>Loading...</p>}

          {!loading && !steps.length && (
            <p className="steps-muted">
              Create the first troubleshooting step.
            </p>
          )}

          {steps.map(step => (
            <button
              key={step.id}
              disabled={busy}
              onClick={() => selectStep(step.id)}
              className={
                'steps-list-item ' +
                (step.id === selectedId
                  ? 'active'
                  : '')
              }
            >
              <span className="steps-number">
                {step.step_order}
              </span>

              <span>
                <strong>{step.title}</strong>
                <small>
                  {step.commands.length} commands · {' '}
                  {step.images.length} images
                </small>
              </span>
            </button>
          ))}

        </aside>

        <div className="steps-content">

          {/* Step Editor */}

          {stepMode && (
            <section className="steps-panel">

              <h3>
                {stepMode === 'new'
                  ? 'Create Step'
                  : 'Edit Step'}
              </h3>

              <form
                className="steps-form"
                key={`${stepMode}-${editingStep?.id || 'new'}`}
                onSubmit={saveStep}
              >

                <label>Step order</label>

                <input
                  type="number"
                  name="step_order"
                  min={1}
                  max={100000}
                  defaultValue={
                    editingStep?.step_order ||
                    nextStepOrder
                  }
                  required
                />

                <label>Title</label>

                <input
                  name="title"
                  defaultValue={editingStep?.title}
                  required
                />

                <label>Description</label>

                <textarea
                  name="description"
                  rows={5}
                  defaultValue={
                    editingStep?.description
                  }
                  required
                />

                <label>Expected result</label>

                <textarea
                  name="expected_result"
                  defaultValue={
                    editingStep?.expected_result || ''
                  }
                />

                <label>Failure action</label>

                <textarea
                  name="failure_action"
                  defaultValue={
                    editingStep?.failure_action || ''
                  }
                />

                <label>Warning</label>

                <textarea
                  name="warning_message"
                  defaultValue={
                    editingStep?.warning_message || ''
                  }
                />

                <div className="admin-form-actions">

                  <button
                    type="button"
                    className="admin-secondary"
                    disabled={busy}
                    onClick={() => setStepMode(null)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="admin-primary"
                    disabled={busy}
                  >
                    {busy ? 'Saving...' : 'Save Step'}
                  </button>

                </div>

              </form>
            </section>
          )}

          {/* Selected Step */}

          {selected && !stepMode && (
            <>
              <section className="steps-panel">

                <div className="steps-section-title">

                  <h3>
                    Step {selected.step_order}: {' '}
                    {selected.title}
                  </h3>

                  <button
                    className="admin-secondary"
                    disabled={busy}
                    onClick={() => setStepMode('edit')}
                  >
                    <Pencil size={17} />
                    Edit
                  </button>

                </div>

                <div className="steps-description">
                  {selected.description}
                </div>

                {selected.expected_result && (
                  <div className="steps-result">
                    <strong>Expected result</strong>
                    <p>{selected.expected_result}</p>
                  </div>
                )}

                {selected.failure_action && (
                  <div className="steps-warning">
                    <strong>Failure action</strong>
                    <p>{selected.failure_action}</p>
                  </div>
                )}

                {selected.warning_message && (
                  <div className="steps-warning">
                    <strong>Warning</strong>
                    <p>{selected.warning_message}</p>
                  </div>
                )}

              </section>

              {/* Commands */}

              <section className="steps-panel">

                <div className="steps-section-title">

                  <h3>
                    <Terminal size={20} />
                    Commands
                  </h3>

                  <button
                    className="admin-primary"
                    disabled={busy}
                    onClick={() =>
                      setCommandEditor('new')
                    }
                  >
                    <Plus size={17} />
                    Add Command
                  </button>

                </div>

                {selected.commands.map(command => (
                  <div
                    key={command.id}
                    className="steps-command"
                  >

                    <div className="steps-section-title">

                      <div>
                        <strong>
                          {command.title || 'Command'}
                        </strong>

                        <small className="steps-muted">
                          {' '}
                          {command.command_type}
                        </small>
                      </div>

                      <div className="admin-actions">

                        <button
                          className="admin-icon-button"
                          disabled={busy}
                          aria-label="Edit command"
                          onClick={() =>
                            setCommandEditor(command)
                          }
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="admin-icon-button"
                          disabled={busy}
                          onClick={() =>
                            deleteCommand(command.id)
                          }
                          aria-label="Delete command"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                    </div>

                    <div className="steps-code">
                      <pre>{command.command_text}</pre>
                    </div>

                    {command.description && (
                      <p>{command.description}</p>
                    )}

                    {Number(command.requires_admin) === 1 && (
                      <small className="steps-warning">
                        Requires administrator privileges
                      </small>
                    )}

                  </div>
                ))}

                {!selected.commands.length && (
                  <p className="steps-muted">
                    No commands added.
                  </p>
                )}

                {/* Command Form */}

                {commandEditor && (
                  <form
                    key={`${selected.id}-${editingCommand?.id || 'new'}`}
                    className="steps-form steps-subform"
                    onSubmit={saveCommand}
                  >

                    <label>Command title</label>

                    <input
                      name="title"
                      defaultValue={
                        editingCommand?.title || ''
                      }
                    />

                    <label>Command type</label>

                    <select
                      name="command_type"
                      defaultValue={
                        editingCommand?.command_type || 'cmd'
                      }
                    >
                      <option value="cmd">CMD</option>
                      <option value="powershell">
                        PowerShell
                      </option>
                      <option value="bash">Bash</option>
                      <option value="cisco">Cisco CLI</option>
                      <option value="sql">SQL</option>
                      <option value="other">Other</option>
                    </select>

                    <label>Command text</label>

                    <textarea
                      name="command_text"
                      className="steps-monospaced"
                      defaultValue={
                        editingCommand?.command_text
                      }
                      required
                    />

                    <label>Description</label>

                    <textarea
                      name="description"
                      defaultValue={
                        editingCommand?.description || ''
                      }
                    />

                    <label>Sort order</label>

                    <input
                      type="number"
                      name="sort_order"
                      min={0}
                      max={100000}
                      defaultValue={
                        editingCommand?.sort_order ??
                        selected.commands.length + 1
                      }
                    />

                    <label className="admin-checkbox">
                      <input
                        type="checkbox"
                        name="requires_admin"
                        defaultChecked={
                          Number(
                            editingCommand?.requires_admin || 0
                          ) === 1
                        }
                      />
                      Requires Administrator
                    </label>

                    <div className="admin-form-actions">

                      <button
                        className="admin-secondary"
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          setCommandEditor(null)
                        }
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="admin-primary"
                        disabled={busy}
                      >
                        Save Command
                      </button>

                    </div>
                  </form>
                )}

              </section>

              {/* Images */}

              <section className="steps-panel">

                <div className="steps-section-title">
                  <h3>
                    <Image size={20} />
                    Images
                  </h3>
                </div>

                <form
                  key={selected.id}
                  className="steps-upload"
                  onSubmit={uploadImages}
                >

                  <Upload size={28} />

                  <strong>Upload screenshots</strong>

                  <small>
                    JPG, PNG, WebP — maximum 5MB each
                  </small>

                  <input
                    name="images"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    required
                    disabled={busy}
                  />

                  <input
                    name="caption"
                    placeholder="Caption (optional)"
                    maxLength={255}
                  />

                  <button
                    className="admin-primary"
                    type="submit"
                    disabled={busy}
                  >
                    <Upload size={17} />
                    {busy ? 'Working...' : 'Upload Images'}
                  </button>

                </form>

                <div className="steps-image-grid">

                  {selected.images.map(image => (
                    <div
                      className="steps-image-card"
                      key={image.id}
                    >

                      <a
                        href={image.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={image.url}
                          alt={image.caption || 'Screenshot'}
                          loading="lazy"
                        />
                      </a>

                      <form
                        key={`${image.id}-${image.caption}-${image.sort_order}`}
                        className="steps-form"
                        onSubmit={event =>
                          updateImage(event, image.id)
                        }
                      >

                        <label>Caption</label>

                        <input
                          name="caption"
                          maxLength={255}
                          defaultValue={image.caption || ''}
                        />

                        <label>Sort order</label>

                        <input
                          name="sort_order"
                          type="number"
                          min={0}
                          max={100000}
                          defaultValue={image.sort_order}
                        />

                        <div className="admin-actions">

                          <button
                            type="submit"
                            className="admin-secondary"
                            disabled={busy}
                          >
                            Save
                          </button>

                          <button
                            type="button"
                            className="admin-icon-button"
                            disabled={busy}
                            aria-label="Delete image"
                            onClick={() =>
                              deleteImage(image.id)
                            }
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>

                      </form>
                    </div>
                  ))}

                </div>

              </section>

            </>
          )}

        </div>
      </div>

    </section>
  )
}