Tests
=====

.. test:: TEST-backend-build_script_passes_builder_output_and_strict_options_to_sphinx
   :id: TEST-backend-build_script_passes_builder_output_and_strict_options_to_sphinx

.. test:: TEST-backend-catalog_models_validate_catalog_and_sync_shapes
   :id: TEST-backend-catalog_models_validate_catalog_and_sync_shapes

.. test:: TEST-backend-tree_normalization_flattens_nodes_and_rejects_bad_children
   :id: TEST-backend-tree_normalization_flattens_nodes_and_rejects_bad_children

.. test:: TEST-backend-version_parser_accepts_supported_forms_and_resolves_snapshot_names
   :id: TEST-backend-version_parser_accepts_supported_forms_and_resolves_snapshot_names

.. test:: TEST-backend-version_lookup_requires_an_exact_snapshot
   :id: TEST-backend-version_lookup_requires_an_exact_snapshot

.. test:: TEST-backend-catalog_validation_rejects_invalid_references_and_urls
   :id: TEST-backend-catalog_validation_rejects_invalid_references_and_urls

.. test:: TEST-backend-missing_requested_snapshot_returns_full_catalog
   :id: TEST-backend-missing_requested_snapshot_returns_full_catalog

.. test:: TEST-backend-missing_version_returns_full_catalog
   :id: TEST-backend-missing_version_returns_full_catalog

.. test:: TEST-backend-invalid_snapshot_returns_full_catalog
   :id: TEST-backend-invalid_snapshot_returns_full_catalog

.. test:: TEST-backend-update_endpoint_rejects_when_updates_are_disabled
   :id: TEST-backend-update_endpoint_rejects_when_updates_are_disabled

.. test:: TEST-backend-update_endpoint_rejects_an_invalid_admin_token
   :id: TEST-backend-update_endpoint_rejects_an_invalid_admin_token

.. test:: TEST-backend-update_endpoint_uses_constant_time_token_comparison
   :id: TEST-backend-update_endpoint_uses_constant_time_token_comparison

.. test:: TEST-backend-update_endpoint_rejects_a_version_downgrade
   :id: TEST-backend-update_endpoint_rejects_a_version_downgrade

.. test:: TEST-backend-update_endpoint_preserves_content_for_an_existing_version
   :id: TEST-backend-update_endpoint_preserves_content_for_an_existing_version

.. test:: TEST-backend-atomic_json_write_replaces_the_target_with_complete_json
   :id: TEST-backend-atomic_json_write_replaces_the_target_with_complete_json

.. test:: TEST-backend-loads_and_validates_the_versioned_catalog
   :id: TEST-backend-loads_and_validates_the_versioned_catalog

.. test:: TEST-backend-matching_version_returns_empty_delta
   :id: TEST-backend-matching_version_returns_empty_delta

.. test:: TEST-backend-major_version_mismatch_returns_full_catalog
   :id: TEST-backend-major_version_mismatch_returns_full_catalog

.. test:: TEST-backend-minor_version_request_returns_a_delta
   :id: TEST-backend-minor_version_request_returns_a_delta

.. test:: TEST-backend-minor_delta_includes_added_changed_and_removed_items
   :id: TEST-backend-minor_delta_includes_added_changed_and_removed_items

.. test:: TEST-backend-update_requires_token_and_writes_catalog_files
   :id: TEST-backend-update_requires_token_and_writes_catalog_files

.. test:: TEST-backend-http_access_log_records_metadata_without_query_or_body
   :id: TEST-backend-http_access_log_records_metadata_without_query_or_body

.. test:: TEST-backend-log_endpoint_appends_structured_diagnostic_event
   :id: TEST-backend-log_endpoint_appends_structured_diagnostic_event

.. test:: TEST-extension-OpenAI_and_Grok_use_compatible_chat-completion_APIs
   :id: TEST-extension-OpenAI_and_Grok_use_compatible_chat-completion_APIs

.. test:: TEST-extension-Anthropic_sends_its_Messages_API_format_and_displays_returned_text
   :id: TEST-extension-Anthropic_sends_its_Messages_API_format_and_displays_returned_text

.. test:: TEST-extension-Google_Gemini_sends_contents_and_displays_candidate_text
   :id: TEST-extension-Google_Gemini_sends_contents_and_displays_candidate_text

.. test:: TEST-extension-L2_ollama_sends_streaming_request_and_returns_final_answer
   :id: TEST-extension-L2_ollama_sends_streaming_request_and_returns_final_answer

.. test:: TEST-extension-L2_ollama_reports_provider_and_network_errors
   :id: TEST-extension-L2_ollama_reports_provider_and_network_errors

.. test:: TEST-extension-L2_caption_capture_records_new_caption_segments
   :id: TEST-extension-L2_caption_capture_records_new_caption_segments

.. test:: TEST-extension-L2_caption_context_returns_recent_text_and_video_metadata
   :id: TEST-extension-L2_caption_context_returns_recent_text_and_video_metadata

.. test:: TEST-extension-L2_caption_history_discards_entries_older_than_five_minutes
   :id: TEST-extension-L2_caption_history_discards_entries_older_than_five_minutes

.. test:: TEST-extension-L2_changed_video_clears_previous_caption_context
   :id: TEST-extension-L2_changed_video_clears_previous_caption_context

.. test:: TEST-extension-L2_video_pause_resume_and_context_message_are_handled
   :id: TEST-extension-L2_video_pause_resume_and_context_message_are_handled

.. test:: TEST-extension-L2_context_prompt_initial_and_followup_format
   :id: TEST-extension-L2_context_prompt_initial_and_followup_format

.. test:: TEST-extension-L2_sidepanel_layout_and_settings_view
   :id: TEST-extension-L2_sidepanel_layout_and_settings_view

.. test:: TEST-extension-L2_context_visibility_and_ai_preferences_persist
   :id: TEST-extension-L2_context_visibility_and_ai_preferences_persist

.. test:: TEST-extension-L2_preferred_ai_url_is_validated_and_persisted
   :id: TEST-extension-L2_preferred_ai_url_is_validated_and_persisted

.. test:: TEST-extension-L2_lookback_setting_is_saved_and_refreshes_context
   :id: TEST-extension-L2_lookback_setting_is_saved_and_refreshes_context

.. test:: TEST-extension-L2_voice_input_appends_to_both_prompt_targets
   :id: TEST-extension-L2_voice_input_appends_to_both_prompt_targets

.. test:: TEST-extension-L2_voice_input_starts_stops_and_appends_final_transcripts
   :id: TEST-extension-L2_voice_input_starts_stops_and_appends_final_transcripts

.. test:: TEST-extension-L2_voice_input_reports_unsupported_and_recognition_errors
   :id: TEST-extension-L2_voice_input_reports_unsupported_and_recognition_errors

.. test:: TEST-extension-L2_sidepanel_startup_applies_context_and_voice_states
   :id: TEST-extension-L2_sidepanel_startup_applies_context_and_voice_states

.. test:: TEST-extension-L2_empty_question_is_rejected_and_focused
   :id: TEST-extension-L2_empty_question_is_rejected_and_focused

.. test:: TEST-extension-L2_sidepanel_binds_active_youtube_tab
   :id: TEST-extension-L2_sidepanel_binds_active_youtube_tab

.. test:: TEST-extension-L2_question_submission_pauses_video_and_dispatches_ai_prompt
   :id: TEST-extension-L2_question_submission_pauses_video_and_dispatches_ai_prompt

.. test:: TEST-extension-L2_question_submission_treats_closed_youtube_tab_as_unbound
   :id: TEST-extension-L2_question_submission_treats_closed_youtube_tab_as_unbound

.. test:: TEST-extension-L2_tab_question_opens_configured_ai_url_when_no_ai_tab_is_bound
   :id: TEST-extension-L2_tab_question_opens_configured_ai_url_when_no_ai_tab_is_bound

.. test:: TEST-extension-L2_tab_question_rebinds_when_the_previously_bound_ai_tab_is_closed
   :id: TEST-extension-L2_tab_question_rebinds_when_the_previously_bound_ai_tab_is_closed

.. test:: TEST-extension-L2_followup_submission_routes_the_followup_prompt
   :id: TEST-extension-L2_followup_submission_routes_the_followup_prompt

.. test:: TEST-extension-L2_enter_and_shift_enter_have_distinct_submission_behavior
   :id: TEST-extension-L2_enter_and_shift_enter_have_distinct_submission_behavior

.. test:: TEST-extension-L2_quick_prompt_populates_question_and_submits
   :id: TEST-extension-L2_quick_prompt_populates_question_and_submits

.. test:: TEST-extension-L2_return_to_youtube_clears_question_and_resumes_video
   :id: TEST-extension-L2_return_to_youtube_clears_question_and_resumes_video

.. test:: TEST-extension-L2_chat_rendering_and_context_clear
   :id: TEST-extension-L2_chat_rendering_and_context_clear

.. test:: TEST-extension-L2_catalog_normalization_merge_and_delta_updates
   :id: TEST-extension-L2_catalog_normalization_merge_and_delta_updates

.. test:: TEST-extension-L2_catalog_initialization_requests_and_merges_server_catalog
   :id: TEST-extension-L2_catalog_initialization_requests_and_merges_server_catalog

.. test:: TEST-extension-L2_catalog_loading_merges_bundled_catalog_and_applies_server_delta
   :id: TEST-extension-L2_catalog_loading_merges_bundled_catalog_and_applies_server_delta

.. test:: TEST-extension-L2_catalog_initialization_uses_cached_server_catalog_when_offline
   :id: TEST-extension-L2_catalog_initialization_uses_cached_server_catalog_when_offline

.. test:: TEST-extension-L2_sidepanel_startup_loads_catalog_and_binds_catalog_controls
   :id: TEST-extension-L2_sidepanel_startup_loads_catalog_and_binds_catalog_controls

.. test:: TEST-extension-L2_catalog_hierarchy_and_search_filter_rendered_videos
   :id: TEST-extension-L2_catalog_hierarchy_and_search_filter_rendered_videos

.. test:: TEST-extension-L2_recommended_video_opens_and_binds_as_source
   :id: TEST-extension-L2_recommended_video_opens_and_binds_as_source

.. test:: TEST-extension-L2_ai_provider_settings_and_source_status
   :id: TEST-extension-L2_ai_provider_settings_and_source_status

.. test:: TEST-extension-L2_ai_source_status_exposes_disconnected_and_connected_tab_states
   :id: TEST-extension-L2_ai_source_status_exposes_disconnected_and_connected_tab_states

.. test:: TEST-extension-L2_api_key_and_model_settings_are_saved
   :id: TEST-extension-L2_api_key_and_model_settings_are_saved

.. test:: TEST-extension-L2_ai_provider_selection_and_mode_are_persisted
   :id: TEST-extension-L2_ai_provider_selection_and_mode_are_persisted

.. test:: TEST-extension-L2_supported_ai_tab_is_connected_and_configured_url_opens_as_fallback
   :id: TEST-extension-L2_supported_ai_tab_is_connected_and_configured_url_opens_as_fallback

.. test:: TEST-extension-L2_sidepanel_startup_binds_ai_source_controls_and_status
   :id: TEST-extension-L2_sidepanel_startup_binds_ai_source_controls_and_status

.. test:: TEST-extension-L2_browser_prompt_injection_pastes_without_submitting
   :id: TEST-extension-L2_browser_prompt_injection_pastes_without_submitting

.. test:: TEST-extension-L2_background_dispatches_api_ollama_and_tab_requests
   :id: TEST-extension-L2_background_dispatches_api_ollama_and_tab_requests

.. test:: TEST-extension-L2_background_activates_bound_tab_and_returns_to_youtube
   :id: TEST-extension-L2_background_activates_bound_tab_and_returns_to_youtube

.. test:: TEST-extension-L2_diagnostics_send_non_sensitive_event_to_backend
   :id: TEST-extension-L2_diagnostics_send_non_sensitive_event_to_backend

.. test:: TEST-extension-initial_prompts_include_context_and_follow-ups_omit_unchanged_context
   :id: TEST-extension-initial_prompts_include_context_and_follow-ups_omit_unchanged_context

Per-Test Implementation Trace
-----------------------------

Run ``python docs/scripts/trace_test_implementations.py`` from the repository
root to execute each Python and extension test separately. Each test must
declare the L2 requirements it verifies in a ``verifies:REQ-*`` comment
(JavaScript) or docstring (Python). The script reports functions called and
files with module-level execution per test, compares those implementation IDs
with the requirements' ``:satisfied_by:`` links, reports code links not reached
by any associated test, and lists static assets separately because runtime
tracing cannot observe them. It also checks that test markers and requirement
``:verified_by:`` links agree.
