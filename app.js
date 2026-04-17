/* ============================================================
   Honeycomb Data Pulse Prototype — Interactions
   ============================================================ */

(function () {
  'use strict';

  // --- Realistic Observability Data ---

  const SCHEMA_COLUMNS = [
    { name: 'trace.trace_id', type: 'string', desc: 'Unique identifier for the distributed trace' },
    { name: 'trace.span_id', type: 'string', desc: 'Unique identifier for this span within a trace' },
    { name: 'trace.parent_id', type: 'string', desc: 'Span ID of the parent span in the trace hierarchy' },
    { name: 'service.name', type: 'string', desc: 'Name of the service that generated this span' },
    { name: 'name', type: 'string', desc: 'Human-readable name describing the operation being performed' },
    { name: 'duration_ms', type: 'float', desc: 'Total duration of the span in milliseconds' },
    { name: 'status_code', type: 'integer', desc: 'HTTP response status code returned by the operation' },
    { name: 'http.method', type: 'string', desc: 'HTTP method used for the request (GET, POST, PUT, etc.)' },
    { name: 'http.url', type: 'string', desc: 'Full URL of the HTTP request including path and query params' },
    { name: 'http.route', type: 'string', desc: 'Parameterized HTTP route pattern (e.g., /api/users/:id)' },
    { name: 'http.target', type: 'string', desc: 'Target path of the HTTP request without host or scheme' },
    { name: 'http.host', type: 'string', desc: 'Hostname or IP address the request was sent to' },
    { name: 'http.status_code', type: 'integer', desc: 'HTTP response status code from the downstream service' },
    { name: 'http.request_content_length', type: 'integer', desc: 'Size of the request body in bytes' },
    { name: 'http.response_content_length', type: 'integer', desc: 'Size of the response body in bytes' },
    { name: 'error', type: 'boolean', desc: 'Whether this span represents an error condition' },
    { name: 'error.message', type: 'string', desc: 'Human-readable error message when the span has an error' },
    { name: 'error.type', type: 'string', desc: 'Classification of the error (e.g., timeout, validation, auth)' },
    { name: 'db.system', type: 'string', desc: 'Database management system identifier (postgresql, redis, etc.)' },
    { name: 'db.statement', type: 'string', desc: 'Database query or command being executed' },
    { name: 'db.operation', type: 'string', desc: 'Database operation type (SELECT, INSERT, UPDATE, DELETE)' },
    { name: 'db.name', type: 'string', desc: 'Name of the database being accessed' },
    { name: 'net.peer.name', type: 'string', desc: 'Remote hostname or IP address of the network peer' },
    { name: 'net.peer.port', type: 'integer', desc: 'Remote port number of the network connection' },
    { name: 'net.transport', type: 'string', desc: 'Transport protocol used for the connection (tcp, udp)' },
    { name: 'rpc.system', type: 'string', desc: 'RPC system identifier (grpc, thrift, etc.)' },
    { name: 'rpc.service', type: 'string', desc: 'Full name of the RPC service being called' },
    { name: 'rpc.method', type: 'string', desc: 'Name of the RPC method being invoked' },
    { name: 'messaging.system', type: 'string', desc: 'Messaging system identifier (kafka, rabbitmq, sqs)' },
    { name: 'messaging.destination', type: 'string', desc: 'Queue or topic name the message is sent to or received from' },
    { name: 'messaging.operation', type: 'string', desc: 'Type of messaging operation (send, receive, process)' },
    { name: 'app.request_id', type: 'string', desc: 'Application-level unique request identifier for correlation' },
    { name: 'app.user_id', type: 'string', desc: 'Identifier of the authenticated user making the request' },
    { name: 'app.team_id', type: 'string', desc: 'Team or organization identifier associated with the request' },
    { name: 'app.feature_flag', type: 'string', desc: 'Feature flag that was evaluated during this operation' },
    { name: 'app.feature_flag.enabled', type: 'boolean', desc: 'Whether the evaluated feature flag was enabled' },
    { name: 'app.cache_hit', type: 'boolean', desc: 'Whether the operation resulted in a cache hit' },
    { name: 'app.retry_count', type: 'integer', desc: 'Number of retry attempts before this operation succeeded' },
    { name: 'app.queue_depth', type: 'integer', desc: 'Depth of the processing queue at the time of this operation' },
    { name: 'meta.annotation_type', type: 'string', desc: 'Type of annotation attached to the span (link, event, etc.)' },
    { name: 'meta.instrumention_library', type: 'string', desc: 'Name and version of the instrumentation library' },
    { name: 'host.name', type: 'string', desc: 'Hostname of the machine where this span was generated' },
  ];

  const SERVICES = [
    {
      name: 'api-gateway',
      color: '#2A9D8F',
      spans: '8,412',
      avgDuration: '23.4ms',
    },
    {
      name: 'user-service',
      color: '#805AC8',
      spans: '3,847',
      avgDuration: '45.2ms',
    },
    {
      name: 'order-processor',
      color: '#D4850A',
      spans: '2,024',
      avgDuration: '112.8ms',
    },
  ];

  const SAMPLE_EVENTS = [
    {
      service: 'api-gateway',
      fields: {
        'trace.trace_id': { value: '7a3f2b1e-9c4d-4a8b-b6e1-2f5a3c8d9e0f', type: 'string' },
        'trace.span_id': { value: 'a1b2c3d4e5f6', type: 'string' },
        'service.name': { value: 'api-gateway', type: 'string' },
        'name': { value: 'GET /api/v1/users', type: 'string' },
        'duration_ms': { value: '23.47', type: 'number' },
        'status_code': { value: '200', type: 'number' },
        'http.method': { value: 'GET', type: 'string' },
        'http.route': { value: '/api/v1/users/:id', type: 'string' },
        'http.url': { value: 'https://api.example.com/api/v1/users/usr_92kf3', type: 'string' },
        'http.host': { value: 'api.example.com', type: 'string' },
        'http.status_code': { value: '200', type: 'number' },
        'http.response_content_length': { value: '1847', type: 'number' },
        'error': { value: 'false', type: 'boolean' },
        'app.request_id': { value: 'req_8f3a2b1c', type: 'string' },
        'app.user_id': { value: 'usr_92kf3', type: 'string' },
        'app.cache_hit': { value: 'true', type: 'boolean' },
        'host.name': { value: 'api-gw-prod-3a', type: 'string' },
      },
    },
    {
      service: 'user-service',
      fields: {
        'trace.trace_id': { value: '7a3f2b1e-9c4d-4a8b-b6e1-2f5a3c8d9e0f', type: 'string' },
        'trace.span_id': { value: 'b2c3d4e5f6a7', type: 'string' },
        'trace.parent_id': { value: 'a1b2c3d4e5f6', type: 'string' },
        'service.name': { value: 'user-service', type: 'string' },
        'name': { value: 'SELECT users', type: 'string' },
        'duration_ms': { value: '45.21', type: 'number' },
        'status_code': { value: '200', type: 'number' },
        'db.system': { value: 'postgresql', type: 'string' },
        'db.statement': { value: 'SELECT id, name, email FROM users WHERE id = $1', type: 'string' },
        'db.operation': { value: 'SELECT', type: 'string' },
        'db.name': { value: 'users_prod', type: 'string' },
        'net.peer.name': { value: 'pg-primary.internal', type: 'string' },
        'net.peer.port': { value: '5432', type: 'number' },
        'error': { value: 'false', type: 'boolean' },
        'app.retry_count': { value: '0', type: 'number' },
        'host.name': { value: 'user-svc-prod-1b', type: 'string' },
      },
    },
    {
      service: 'order-processor',
      fields: {
        'trace.trace_id': { value: 'c4d5e6f7-a8b9-0c1d-2e3f-4a5b6c7d8e9f', type: 'string' },
        'trace.span_id': { value: 'c3d4e5f6a7b8', type: 'string' },
        'service.name': { value: 'order-processor', type: 'string' },
        'name': { value: 'process_order', type: 'string' },
        'duration_ms': { value: '112.83', type: 'number' },
        'status_code': { value: '201', type: 'number' },
        'messaging.system': { value: 'kafka', type: 'string' },
        'messaging.destination': { value: 'orders.created', type: 'string' },
        'messaging.operation': { value: 'process', type: 'string' },
        'app.queue_depth': { value: '47', type: 'number' },
        'error': { value: 'false', type: 'boolean' },
        'app.feature_flag': { value: 'new-pricing-engine', type: 'string' },
        'app.feature_flag.enabled': { value: 'true', type: 'boolean' },
        'host.name': { value: 'order-proc-prod-2a', type: 'string' },
      },
    },
  ];

  const INSIGHTS = [
    {
      type: 'good',
      text: 'Distributed tracing is properly configured',
      detail: 'trace.trace_id and trace.span_id detected — spans can be correlated into full traces.',
    },
    {
      type: 'good',
      text: 'HTTP instrumentation detected across services',
      detail: 'http.method, http.route, and http.status_code fields enable request-level analysis.',
    },
    {
      type: 'warn',
      text: 'Error rate fields present but low coverage',
      detail: 'error and error.message columns exist but only 2.3% of spans have error=true. Verify error instrumentation.',
    },
    {
      type: 'info',
      text: 'Database operations tracked with query details',
      detail: 'db.system, db.statement, and db.operation allow slow query identification in user-service.',
    },
    {
      type: 'info',
      text: 'Custom application context enriches traces',
      detail: 'app.user_id, app.request_id, and app.feature_flag enable user-level and feature-level debugging.',
    },
  ];

  // --- State Management ---

  let currentState = 'success';
  let currentEventIndex = 0;
  let schemaExpanded = false;
  let schemaFilter = '';

  // --- DOM Helpers ---

  function $(selector) {
    return document.querySelector(selector);
  }

  function $$(selector) {
    return document.querySelectorAll(selector);
  }

  // --- State Switching ---

  function switchState(newState) {
    currentState = newState;

    // Hide all states
    $$('.page-state').forEach(function (el) {
      el.style.display = 'none';
    });

    // Show selected state
    var stateEl = $('#state-' + newState);
    if (stateEl) {
      stateEl.style.display = 'block';
    }

    // Update switcher buttons
    $$('.state-switcher button').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-state') === newState);
    });

    // Trigger loading animation if switching to loading
    if (newState === 'loading') {
      runLoadingAnimation();
    }
  }

  // --- Tab Switching ---

  function initTabs() {
    $$('.tab-button').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        var tabId = this.getAttribute('data-tab');
        var tabContainer = this.closest('.tabs-container');

        // Deactivate all tabs in this container
        tabContainer.querySelectorAll('.tab-button').forEach(function (btn) {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        });

        tabContainer.querySelectorAll('.tab-panel').forEach(function (panel) {
          panel.classList.remove('active');
        });

        // Activate clicked tab
        this.classList.add('active');
        this.setAttribute('aria-selected', 'true');

        var panel = tabContainer.querySelector('#panel-' + tabId);
        if (panel) {
          panel.classList.add('active');
        }
      });

      // Keyboard navigation for tabs
      tabBtn.addEventListener('keydown', function (e) {
        var tabs = Array.from(this.closest('.tabs-header').querySelectorAll('.tab-button'));
        var index = tabs.indexOf(this);

        if (e.key === 'ArrowRight') {
          e.preventDefault();
          var next = tabs[(index + 1) % tabs.length];
          next.focus();
          next.click();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          var prev = tabs[(index - 1 + tabs.length) % tabs.length];
          prev.focus();
          prev.click();
        }
      });
    });
  }

  // --- Schema Table ---

  function renderSchemaTable(containerId, filter, expanded) {
    var tbody = document.getElementById(containerId);
    if (!tbody) return;

    var filtered = SCHEMA_COLUMNS;
    if (filter) {
      var lowerFilter = filter.toLowerCase();
      filtered = SCHEMA_COLUMNS.filter(function (col) {
        return col.name.toLowerCase().includes(lowerFilter) ||
               col.desc.toLowerCase().includes(lowerFilter) ||
               col.type.toLowerCase().includes(lowerFilter);
      });
    }

    var visible = expanded ? filtered : filtered.slice(0, 10);

    tbody.innerHTML = visible.map(function (col) {
      var typeClass = 'type-badge type-badge--' + col.type;
      return '<tr>' +
        '<td><span class="schema-col-name">' + escapeHtml(col.name) + '</span></td>' +
        '<td class="schema-col-type"><span class="' + typeClass + '">' + col.type + '</span></td>' +
        '<td class="schema-col-desc">' + escapeHtml(col.desc) + '</td>' +
        '</tr>';
    }).join('');

    // Update count
    var countEl = document.getElementById('schema-visible-count');
    if (countEl) {
      countEl.textContent = visible.length;
    }

    // Update show more button
    var showMoreEl = document.getElementById('schema-show-more');
    var toggleBtn = document.getElementById('schema-toggle-btn');
    if (showMoreEl && toggleBtn) {
      if (filter || filtered.length <= 10) {
        showMoreEl.style.display = 'none';
      } else {
        showMoreEl.style.display = 'flex';
        toggleBtn.textContent = expanded
          ? 'Show fewer columns'
          : 'Show all ' + filtered.length + ' columns';
      }
    }
  }

  // --- Services Grid ---

  function renderServices(containerId) {
    var grid = document.getElementById(containerId);
    if (!grid) return;

    grid.innerHTML = SERVICES.map(function (svc) {
      return '<article class="service-card">' +
        '<div class="service-card-name">' +
          '<span class="service-dot"></span>' +
          escapeHtml(svc.name) +
        '</div>' +
        '<div class="service-stats">' +
          '<div class="service-stat">' +
            '<span class="service-stat-label">Spans</span>' +
            '<span class="service-stat-value">' + svc.spans + '</span>' +
          '</div>' +
          '<div class="service-stat">' +
            '<span class="service-stat-label">Avg Duration</span>' +
            '<span class="service-stat-value">' + svc.avgDuration + '</span>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  // --- Sample Events ---

  function renderEvent(index) {
    var eventBody = document.getElementById('event-body');
    if (!eventBody) return;

    var event = SAMPLE_EVENTS[index];
    if (!event) return;

    // Update service badge
    var serviceBadge = $('.sample-event-service');
    if (serviceBadge) {
      serviceBadge.innerHTML = '<span class="live-dot" aria-hidden="true"></span>' + escapeHtml(event.service);
    }

    // Update counter
    var currentEl = document.getElementById('event-current');
    if (currentEl) currentEl.textContent = index + 1;

    // Update nav buttons
    var prevBtn = document.getElementById('event-prev');
    var nextBtn = document.getElementById('event-next');
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === SAMPLE_EVENTS.length - 1;

    // Render fields
    eventBody.innerHTML = Object.keys(event.fields).map(function (key) {
      var field = event.fields[key];
      var valueClass = 'event-field-value event-field-value--' + field.type;
      var displayValue = field.type === 'string' ? '"' + escapeHtml(field.value) + '"' : field.value;
      return '<div class="event-field">' +
        '<span class="event-field-key">' + escapeHtml(key) + '</span>' +
        '<span class="' + valueClass + '">' + displayValue + '</span>' +
      '</div>';
    }).join('');
  }

  // --- Insights ---

  function renderInsights(containerId) {
    var list = document.getElementById(containerId);
    if (!list) return;

    list.innerHTML = INSIGHTS.map(function (insight) {
      var iconHtml;
      if (insight.type === 'good') {
        iconHtml = '<svg class="insight-icon insight-icon--good" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">' +
          '<circle cx="10" cy="10" r="7"/><path d="M7 10l2 2 4-4"/></svg>';
      } else if (insight.type === 'warn') {
        iconHtml = '<svg class="insight-icon insight-icon--warn" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">' +
          '<path d="M10 3L2 17h16L10 3z"/><path d="M10 8v3M10 14v0.5"/></svg>';
      } else {
        iconHtml = '<svg class="insight-icon insight-icon--info" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">' +
          '<circle cx="10" cy="10" r="7"/><path d="M10 9v4M10 7v0.5"/></svg>';
      }

      return '<li class="insight-item">' +
        iconHtml +
        '<div>' +
          '<div class="insight-text">' + escapeHtml(insight.text) + '</div>' +
          '<div class="insight-detail">' + escapeHtml(insight.detail) + '</div>' +
        '</div>' +
      '</li>';
    }).join('');
  }

  // --- Loading Animation ---

  function runLoadingAnimation() {
    var percent = 0;
    var steps = ['step-schema', 'step-services', 'step-fields', 'step-insights'];
    var stepThresholds = [0, 25, 55, 82];

    function tick() {
      if (currentState !== 'loading') return;

      percent = Math.min(percent + 1, 100);

      var percentEl = document.getElementById('loading-percent');
      var barEl = document.getElementById('loading-bar-fill');
      if (percentEl) percentEl.textContent = percent + '%';
      if (barEl) barEl.style.width = percent + '%';

      // Update step states
      for (var i = 0; i < steps.length; i++) {
        var stepEl = document.getElementById(steps[i]);
        if (!stepEl) continue;

        if (percent >= stepThresholds[i] + 20) {
          stepEl.className = 'loading-step done';
        } else if (percent >= stepThresholds[i]) {
          stepEl.className = 'loading-step active';
        } else {
          stepEl.className = 'loading-step';
        }
      }

      if (percent < 100) {
        var delay = percent < 20 ? 40 : percent < 60 ? 60 : percent < 90 ? 80 : 120;
        setTimeout(tick, delay);
      }
    }

    // Reset
    var percentEl = document.getElementById('loading-percent');
    var barEl = document.getElementById('loading-bar-fill');
    if (percentEl) percentEl.textContent = '0%';
    if (barEl) barEl.style.width = '0%';

    steps.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.className = 'loading-step';
    });

    setTimeout(tick, 300);
  }

  // --- Utility ---

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // --- Event Listeners ---

  function init() {
    // State switcher
    $$('.state-switcher button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchState(this.getAttribute('data-state'));
      });
    });

    // Tabs
    initTabs();

    // Schema table (success state)
    renderSchemaTable('schema-table-body', '', false);

    // Schema table (stale state)
    renderSchemaTable('schema-table-body-stale', '', false);

    // Schema search
    var searchInput = document.getElementById('schema-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        schemaFilter = this.value;
        schemaExpanded = false;
        renderSchemaTable('schema-table-body', schemaFilter, false);
      });
    }

    // Schema show more/fewer
    var toggleBtn = document.getElementById('schema-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        schemaExpanded = !schemaExpanded;
        renderSchemaTable('schema-table-body', schemaFilter, schemaExpanded);
      });
    }

    // Services
    renderServices('services-grid');
    renderServices('services-grid-stale');

    // Sample events
    renderEvent(0);

    var prevBtn = document.getElementById('event-prev');
    var nextBtn = document.getElementById('event-next');

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (currentEventIndex > 0) {
          currentEventIndex--;
          renderEvent(currentEventIndex);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (currentEventIndex < SAMPLE_EVENTS.length - 1) {
          currentEventIndex++;
          renderEvent(currentEventIndex);
        }
      });
    }

    // Insights
    renderInsights('insights-list');
    renderInsights('insights-list-stale');

    // Check again button (empty state)
    var checkAgainBtn = document.getElementById('check-again-btn');
    if (checkAgainBtn) {
      checkAgainBtn.addEventListener('click', function () {
        switchState('loading');
      });
    }

    // Retry button (error state)
    var retryBtn = document.getElementById('retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        switchState('loading');
      });
    }

    // Debug panel: show via ?debug=1 query param or Shift+D keyboard shortcut
    var switcher = document.querySelector('.state-switcher');
    if (switcher) {
      // Show if ?debug=1 is in the URL
      if (window.location.search.indexOf('debug=1') !== -1) {
        switcher.classList.add('visible');
      }

      // Toggle on Shift+D
      document.addEventListener('keydown', function (e) {
        if (e.shiftKey && e.key === 'D') {
          switcher.classList.toggle('visible');
        }
      });
    }

    // Start on success state
    switchState('success');
  }

  // --- Boot ---

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
