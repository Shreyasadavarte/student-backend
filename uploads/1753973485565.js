"use strict";

var luna_app = {};
var dsplma = {};

luna_app.luna_datac_BroadcastChannel = new BroadcastChannel('luna_datac_BroadcastChannel');
luna_app.luna_login_BroadcastChannel = new BroadcastChannel('luna_login_BroadcastChannel');

luna_app.luna_datac_BroadcastChannel.onmessage = function(event) {
	if (typeof luna_datac != 'undefined') {
		luna_datac[event.data.datac_key] = event.data.datac_value;
	}
};

luna_app.luna_login_BroadcastChannel.onmessage = function(event) {
	if (luna_ws.login_session_hash != event.data && luna_ws.login_session_hash != '') {
		window.location.href = "/";
	}
};

dsplma.log = console.log; // Only for debugging

luna_app.announcement = "";

// Due to elections in Maharashtra, our office will remain closed on 20 November 2024 (Wed). Servers will continue to work. ERP, Mobile App, Payment Gateway will continue to work. Support team will not be available. Please plan your requests accordingly. Inconvenience caused is deeply regretted.

// Due to a scheduled server maintenance, all our services (ERP, SMS, Mobile App, Email, Websites, CMS, Payment Gateway) will be unavailable from 21 Sep 2024 (Sat) 10:30 pm to 22 Sep 2024 (Sun) 10:30 am IST. Inconvenience caused is deeply regretted.

// Due to a scheduled server maintenance, all our services (ERP, SMS, Mobile App, Email, Websites, CMS, Payment Gateway) may be unavailable from 26 April 2023 (Wed) 9:30 pm to 27 April 2023 (Thu) 1:30 am IST. Inconvenience caused is deeply regretted.

// Due to a scheduled server maintenance, all our services (ERP, SMS, Mobile App, Email, Websites, CMS, Payment Gateway) may be unavailable on 28 March 2023 (Tue) from 1:30 am to 03:30 am IST. Inconvenience caused is deeply regretted.

// "Due to a scheduled server maintenance, all our services (ERP, SMS, Mobile App, Email, Websites, CMS, Payment Gateway) may be unavailable from 15 Feb 2023 (Wednesday) 23:30 pm to 16 Feb 2023 (Thursday) 03:30 am IST. Inconvenience caused is deeply regretted.";

luna_app.handle_shortcut_key = function(shortcut) {
	shortcut = shortcut.toLowerCase();

	switch(shortcut) {
		case "f9":
			$("#keyboard_shortcut_wrapper").collapse('toggle');
			$("#universal_search_wrapper").collapse('hide');
			return false;

		case "alt+end":
			luna_app.trigger_shortcut_handler('alt_plus_end_event_handler');
			return false;

		case "alt+1":
			luna_app.show_url_from_field('alt_1_url');
			return false;

		case "alt+2":
			luna_app.show_url_from_field('alt_2_url');
			return false;

		// case "alt+f":
		case "alt+c":
			luna_app.show_home_page();
			return false;

		case "alt+r":
			luna_app.reload_data_cache();
			return false;

		case "alt+q":
			luna_app.hashchange();
			return false;

		case "f1":
			luna_app.show_doc_page_url();
			return false;

		case "alt+t": // New Tab
			$("#new_window_icon").trigger('click');
			return false;

		case "alt+z": // enable color box in sg
			luna_tf.enable_hide_unhide_box();
			return false;

		case "alt+w":
			luna_app.switch_account();
			return false;

		case "alt+l": // Logout
			luna_app.logoff();
			return false;

		case "f4":
			$("#menu_search").val('');
			$("#menu_search").focus();
			return false;

		case "f8":
			// if modal is visible, just return false, do not show universal_search
			$("#universal_search_wrapper").collapse('toggle');
			$("#keyboard_shortcut_wrapper").collapse('hide');
			return false;

		case "esc":
			// if modal is visible, just hide modal, not universal_search
			$("#universal_search_wrapper").collapse('hide');
			$("#keyboard_shortcut_wrapper").collapse('hide');
			return false;

		default: {
			let shortcut_element = $(".luna_shortcut_handler[luna_shortcut='" + shortcut + "']:visible");
			if (shortcut_element.length == 0) {
				return true;
			}
			if (shortcut_element.length > 1) {
				luna_app.show_error_message("You have pressed correct shortcut key (" + shortcut + "). But ERP is unable to process your request. Please contact Customer Care");
				return false;
			}

			var $focused_element = $(':focus');
			$focused_element.trigger('blur');

			shortcut_element[0].click();

			$focused_element.focus();

			return false;
		}
	}

};

luna_app.switch_account = function() {
	if ($("#MENU_LINK_ID___21").length == 1) {
		luna_app.navigate_to(20137304, '', '');
	}
};

luna_app.handle_shortcut_keycode = function(altkey, keycode) {
	var character = String.fromCharCode(keycode);
	character = character.toLowerCase();
	luna_app.handle_shortcut_key(altkey + '+' + character);
};

luna_app.keyboard_shortcuts = [
	"Esc",

	"Alt+End",

	"F1", // show_doc_page_url
	"F4", // focus menu_search
	"F8", // open search modal
	"F9", // toggle keyboard shortcut wrapper

	"Alt+pageup", // Show previous record
	"Alt+pagedown", // Show next record

	"Alt+F5",  // Toggle Cash Payment or Cash Receipt

	// Arranged alphabetically from here

	"Alt+1", // Add something (depends on the page, opens in new tab)
	"Alt+2", // Edit something (depends on the page, opens in new tab)

	"Alt+a", // Add (HOT), Add (buttons on pages like Ledger Master)
	"Alt+b", // back to my website
	"Alt+c", // Close page and go to home page
	"Alt+d", // Delete (HOT), Delete (buttons on pages like Ledger Master)
	"Alt+e", // Export to Excel
	"Alt+f", // Collect Fee or Cancel Fee Receipt (in BSS and VFR respectively)
	"Alt+h", // Search / Show button
	"Alt+l", // Logout
	"Alt+p", // Click Print button (eg on View Fee Receipt page)
	"Alt+q", // Quick refresh page
	"Alt+r", // reload_data_cache
	"Alt+s", // Save (HOT), Save (form), Search
	"Alt+t", // Open New Tab
	"Alt+w", // Switch Account
	"Alt+z", // enable color box in sg
	// "Alt+w", // Show button

];

luna_app.register_keyboard_shortcuts = function() {
	jQuery.hotkeys.options.filterTextInputs = false;

	var shortcuts = luna_app.keyboard_shortcuts;

	$.each(shortcuts, function(i, e) {
		$(document).bind('keydown', shortcuts[i], function() {
			if ($('html').hasClass('waitCursor')) {
				return;
			}

			return luna_app.handle_shortcut_key(shortcuts[i]);
		});
	});

};

/*
Use luna_app.is_mobile_browser() to check if browser name indicates it is a mobile browser.
This function returns true in cordova.
This function returns true when using ERP on mobile browser.

Use luna_app.is_mobile_app to check if code common between ERP and cordova app was started from cordova or not
luna_app.is_mobile_app will be false when running from ERP.
luna_app.is_mobile_app will be true when running inside APK, or running from browser using https://domain/ma/ url or using file://ma/index.html

Use dsplma.is_web_browser to check if cordova app is running from browser using /ma/ URL.
dsplma.is_web_browser will be false when running from APK or using browser using using file://ma/index.html
dsplma.is_web_browser will be true when running from browser using https://domain/ma/ url
*/
luna_app.is_mobile_browser = function() {
	return luna_utils.is_mobile_browser();
};

luna_app.full_screen_window = function() {
	if (!document.fullscreenElement) {
		document.documentElement.requestFullscreen();
	}
	else if (document.exitFullscreen) {
		document.exitFullscreen();
	}
};

luna_app.trigger_shortcut_handler = function(field_id) {
	// console.log(field_id);
	var $field = $("#" + field_id);

	if ($field.length == 1) {
		var function_name = $field.val();
		if (function_name != '') {
			eval(function_name + "()");
		}
	}

};

luna_app.show_url_from_field = function(field_id) {
	var $field = $("#" + field_id);

	if ($field.length == 1) {
		var url = $field.val();
		if (url != '') {
			luna_app.navigate_to_hashurl(url, '', true, '');
		}
	}
};

luna_app.close_menu = function() {
	$("#cbp-hrmenu li.cbp-hropen").removeClass('cbp-hropen');
};

luna_app.show_doc_page_url = function() {
	var $field = $("#doc_page_url");

	if ($field.length == 1) {
		var doc_page_url = $field.val();
		if (doc_page_url != '') {
			luna_app.download_file_as_popup(doc_page_url);
		}
	}
};

luna_app.reload_data_cache = function() {
	luna_ws.get_response({
		___ca : 10449871,
		success_function : function(response) {
			if (response.response_code == 1) {
				luna_datac.acc_ledgers = response.acc_ledgers;
				luna_datac.inv2_product_types = response.inv2_product_types;
				luna_datac.inv2_products = response.inv2_products;
				luna_datac.inv2_locations = response.inv2_locations;
				luna_datac.inv2_products_with_bom = luna_utils.filter_JSON_Array(luna_datac.inv2_products, 'has_bom', 1);
				luna_datac.inv2_units = response.inv2_units;
				luna_datac.inv2_price_levels = response.inv2_price_levels;
				luna_datac.acc_ledger_groups = response.acc_ledger_groups;

				luna_app.trigger_shortcut_handler('on_cache_update');

			}
			else {
				luna_app.show_error_message(response.response_message);
			}
		}
	});
};

luna_app.seconds_remaining_in_session = 600; // Initial value of 10 minutes.

luna_app.show_session_timer_during_last_n_seconds = 180;

luna_app.queue_heartbeat = function() {
	setTimeout(
		function() {
			luna_ws.get_response({
				___ca : 10487746,
				data2send : 'k=' + Math.random(),
				success_function : function(response) {
					if (response.response_code == 1) {
						var seconds_remaining = response.seconds_remaining;
						luna_app.seconds_remaining_in_session = seconds_remaining;
						var poll_after_seconds = Math.min(60, seconds_remaining);
						if (seconds_remaining > luna_app.show_session_timer_during_last_n_seconds) {
							poll_after_seconds = seconds_remaining - luna_app.show_session_timer_during_last_n_seconds;
						}
						setTimeout(luna_app.queue_heartbeat, (poll_after_seconds * 1000));
					}
					else {
						luna_app.queue_heartbeat();
					}
				},
				showBusyUI : false,
			});
		},
		60000
	);
};

luna_app.show_session_expiry_timer = function() {
	luna_app.seconds_remaining_in_session = luna_app.seconds_remaining_in_session - 1;
	var seconds_remaining = luna_app.seconds_remaining_in_session;
	if (seconds_remaining > 0 && seconds_remaining < luna_app.show_session_timer_during_last_n_seconds) {
		var mins = Math.floor(seconds_remaining / 60);
		var seconds = seconds_remaining - (mins * 60);
		if (seconds < 10) {
			seconds = "0" + seconds;
		}
		$('#session_expiry_timer').html(mins + ":" + seconds).show();
		if ((seconds_remaining < 31 && seconds_remaining % 10 == 0) || (seconds_remaining < 121 && seconds_remaining % 30 == 0)) {
			luna_app.beep(150);
		}
	}
	else {
		$('#session_expiry_timer').hide();
	}
};

luna_app.audioCtx = new (window.AudioContext || window.webkitAudioContext || window.audioContext);

//All arguments are optional:
//duration of the tone in milliseconds. Default is 500
//frequency of the tone in hertz. default is 440
//volume of the tone. Default is 1, off is 0.
//type of tone. Possible values are sine, square, sawtooth, triangle, and custom. Default is sine.
//callback to use on end of tone
luna_app.beep = function(duration, frequency, volume, type, callback) {
    var oscillator = luna_app.audioCtx.createOscillator();
    var gainNode = luna_app.audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(luna_app.audioCtx.destination);

    if (volume){gainNode.gain.value = volume;}
    if (frequency){oscillator.frequency.value = frequency;}
    if (type){oscillator.type = type;}
    if (callback){oscillator.onended = callback;}

    oscillator.start(luna_app.audioCtx.currentTime);
    oscillator.stop(luna_app.audioCtx.currentTime + ((duration || 500) / 1000));
};

luna_app.get_response_and_download_file = function(___ca, data2send) {
	luna_ws.get_response({
		___ca : ___ca,
		data2send : data2send,
		success_function : function(response) {
			if (response.response_code == 1) {
				luna_app.download_file_as_popup(response.download_file);
			}
			else {
				luna_app.show_error_message(response.response_message);
			}
		}
	});
};

luna_app.download_file_as_popup = function(download_file) {
	var protocol = download_file.substring(0, 4)
	if (protocol.toLowerCase() != 'http') {
		download_file = luna_ws.WEBSERVICE_HOST + '/' + download_file;
	}
	luna_app.window_open2(download_file);
};

luna_app.window_open2 = function(pdfUrl) {
	const a = document.createElement('a');
	a.href = pdfUrl;
	a.target = '_blank'; // Open in a new tab
	a.rel = 'noopener noreferrer';

	// document.body.appendChild(a);

	// Programmatically trigger a click on the anchor element
	try {
		a.click();
	}
	catch (err) {
		luna_app.window_open(url);
	}
	// document.body.removeChild(a);
};

luna_app.window_open = function(url, target, windowFeatures) {
	target = typeof target == 'undefined' ? '' : target;
	windowFeatures = typeof windowFeatures == 'undefined' ? '' : windowFeatures;

	var newWin = window.open(url, target, windowFeatures);

	if (!newWin || newWin.closed || typeof newWin.closed == 'undefined') {
		luna_app.show_error_message("Popup appears to be blocked. Please allow popups from this site");
		return false;
	}
	else {
		newWin.focus();
		return true;
	}
};

window.onerror = function(msg, url, line, col, error) {
   // Note that col & error are new to the HTML 5 spec and may not be supported in every browser.
   var extra = !col ? '' : '\ncolumn: ' + col;
   extra += !error ? '' : '\nerror: ' + error;
   url = url + "|" + window.location;

   // You can view the information in an alert to see things working like this:
   // console.log("Error: " + msg + "\nurl: " + url + "\nline: " + line + extra);

   // TODO: Report this error via ajax so you can keep track of what pages have JS issues

   var suppressErrorAlert = false;
   // If you return true, then error alerts (like in older versions of Internet Explorer) will be suppressed.
   return suppressErrorAlert;
};

luna_app.load_menu = function() {
	var parser = new UAParser();
	var userOs = parser.getOS();
	var os = userOs.name + " " + userOs.version;
	var resolution = '';
	if (window) {
		if (window.screen) {
			resolution = window.screen.width + "x" + window.screen.height;
		}
	}
	luna_ws.get_response({
		___ca : 10728332,
		data2send : "RESOLUTION=" + resolution + "&OS=" + os,
		success_function : function(html) {
			$("#menuBar").html(html);
		},
		dataType : 'html'
	});
};

luna_app.init_universal_search = function() {
	$("#keyboard_shortcut_wrapper").on('show.bs.collapse', function() {
		luna_app.show_hide_shortcut_icons();
	});

	if ($("#universal_search_td").length == 0) {
		return;
	}

	let search_settings = luna_datac.universal_search_settings;
	if (search_settings.length == 0) {
		$("#universal_search_td").remove();
		return;
	}

	$("#close_universal_search").on('click', function() {
		$("#universal_search_wrapper").collapse('hide');
	});

	$("#universal_search_wrapper").on('shown.bs.collapse', function() {
		$("#SEARCH_SELECT").trigger("chosen:activate");

		$("#universal_search_wrapper").css('right', '0px');

		let left_offset = $("#universal_search_wrapper").offset().left;
		if (left_offset < 0) {
			$("#universal_search_wrapper").css('right', left_offset + 'px');
		}
	});

	$("#universal_search_td").show();
	$("#SEARCH_SELECT").chosen({width: "100%", search_contains : true});
	luna_hf.populate_dropdown('SEARCH_SELECT', search_settings, 'type_id', 'option_text', 1);
	$("#SEARCH_SELECT").trigger("chosen:updated");

	$("#search_input_div").html(luna_hf.create_string_field_only('Field', 'SEARCH_INPUT', 1, 999, '', 'text', 300));

	$("#SEARCH_INPUT").css('width', '100%').autocomplete({
		source : [],
		autoFocus : true,
	});

	luna_app.update_autocomplete_source();

	$("#SEARCH_SELECT").on('change', function() {
		luna_app.update_autocomplete_source();
	});

};

luna_app.update_autocomplete_source = function() {
	let universal_search_settings = luna_datac.universal_search_settings;
	let type_id = $("#SEARCH_SELECT").val();
	let setting = luna_utils.search_JSON_array(universal_search_settings, 'type_id', type_id);
	$("#SEARCH_INPUT").autocomplete('option', 'source', []).val('');
	if (setting) {
		$("#search_label").html(setting.label);
		$("#SEARCH_INPUT").attr('field-name', setting.label);
		if (setting.source != '') {
			let datac_source = eval('luna_datac.' + setting.source);
			let new_array = [];
			for (let x=0; x<datac_source.length; x++) {
				new_array.push({
					"label" :  datac_source[x][setting.display_column],
					"id" : datac_source[x][setting.value_column],
				})
			}
			$("#SEARCH_INPUT").autocomplete('option', 'source', new_array);
		}
	}
};

luna_app.submit_universal_search = function() {
	if (luna_v.validateField($("#SEARCH_INPUT"))) {
		let search_input_val = $("#SEARCH_INPUT").val();
		let type_id = $("#SEARCH_SELECT").val();
		if (type_id == 1 ||
			type_id == 2 ||
			type_id == 3 ||
			type_id == 6 ||
			type_id == 8 ||
			type_id == 9 ||
			type_id == 10 ||
			type_id == 11 ||
			type_id == 12 ||
			type_id == 14
		){
			let autocomplete_source_array = $("#SEARCH_INPUT").autocomplete('option', 'source');
			let record = luna_utils.search_JSON_array(autocomplete_source_array, 'label', search_input_val);

			if (record) {
				let url = '';
				if (type_id == 1) { // Edit user
					url = '#___ca=20654859&ID=' + record.id;
				}
				else if (type_id == 2) { // Edit Ledger
					url = '#___ca=20280564&ID=' + record.id;
				}
				else if (type_id == 3) { // Edit Employee
					url = '#___ca=20221629&EMP_ID=' + record.id;
				}
				else if (type_id == 6) { // edit inv2 product
					url = '#___ca=20010790&PRODUCT_ID=' + record.id;
				}
				else if (type_id == 8) { // INV Product master
					url = '#___ca=20838742&PRODUCT_ID=' + record.id;
				}
				else if (type_id == 9) { // Edit Client
					url = '#___ca=20265596&ID=' + record.id;
				}
				else if (type_id == 10) { // Assign Roles to User
					url = '#___ca=20741645&t2_id=10357434&USER_ID=' + record.id;
				}
				else if (type_id == 11) { // Reset Password
					url = '#___ca=20537962&ID=' + record.id;
				}
				else if (type_id == 12) { // Assign Roles to Client
					url = '#___ca=20741645&t2_id=10520886&ID=' + record.id;
				}

				if (url != '') {
					$("#universal_search_wrapper").collapse('hide');
					setTimeout(function(){ $("#SEARCH_INPUT").val(''); }, 50);
					luna_app.navigate_to_hashurl(url, '', false, '');
				}
			}
			else {
				if (type_id == 14) { // view fee receipt
					$("#universal_search_wrapper").collapse('hide');
					setTimeout(function(){ $("#SEARCH_INPUT").val(''); }, 50);
					luna_app.navigate_to_hashurl('#___ca=20198092&RECEIPT_NUM=' + search_input_val, '', false, '');
				}
				else {
					luna_app.show_error_message('No data found.');
					return;
				}
			}
		}
		else {
			luna_ws.get_response({
				___ca : 10406203,
				data2send : 'type_id=' + type_id + '&value=' + search_input_val,
				success_function : function(response) {
					if (response.response_code == 1) {
						let url = response.url;
						if (url != '') {
							$("#universal_search_wrapper").collapse('hide');
							setTimeout(function(){ $("#SEARCH_INPUT").val(''); }, 50);
							luna_app.navigate_to_hashurl(url, '', false, '');
						}
					}
					else {
						luna_app.show_error_message(response.response_message);
					}
				},
			});
		}
	}
};

luna_app.resize_app_body = function() {
	if (luna_app.is_mobile_browser()) {
		$("#menu_search").closest('td').hide();
		$("#mobile_browser_status_div").show();
		$("#statusBar").appendTo('#mobile_browser_status_div');
		$("#body").addClass('is_mobile_browser');
		$("#body").removeClass('is_erp_browser');
	}
	else {
		$("#menu_search").closest('td').show();
		$("#mobile_browser_status_div").hide();
		$("#statusBar").appendTo('#statusBar_td');
		$("#body").removeClass('is_mobile_browser');
		$("#body").addClass('is_erp_browser');
	}

	let space_from_top = $("#menuBarContainer").outerHeight();
	$("#favorite_menu_items_inner_container").css("padding-top", space_from_top + 13 + 'px');

	luna_app.update_root_top_offset_css_variable();

	luna_app.manage_arrow_anchors();
	// luna_chat_window.adjust_chat_window_height();
};

luna_app.update_root_top_offset_css_variable = function() {
	let menu_bar_height = $("#menuBarContainer").outerHeight();

	let favbarheight_if_pinned = $("#favourite_buttons_container").hasClass('make_it_stick') ? $("#favourite_buttons_container").outerHeight() : 0;

	let space_from_top = menu_bar_height + favbarheight_if_pinned;

	$(":root")[0].style.setProperty('--body_height', visualViewport.height - space_from_top + 'px'); // being used in hot

	$(":root")[0].style.setProperty('--menu_bar_height', menu_bar_height + 'px'); // being used in hot

	$(":root")[0].style.setProperty('--header_top_offset', space_from_top); // being used in hot
	$(":root")[0].style.setProperty('--header_top_offset_in_px', space_from_top + 'px');
	$(":root")[0].style.setProperty('--menu_bar_scroll_height', document.documentElement.clientHeight - space_from_top - 5 + 'px');

	if (!$("#favourite_buttons_container").hasClass('make_it_stick')) {
		favbarheight_if_pinned = $("#favourite_buttons_container").hasClass('pos_fixed_at_top') ? $("#favourite_buttons_container").outerHeight() : favbarheight_if_pinned;

		space_from_top += favbarheight_if_pinned;
	}

	$("#app_body_container").css("padding-top", space_from_top + 'px');

};

luna_app.close_page = function() {
	$("#universal_search_wrapper, #keyboard_shortcut_wrapper").collapse('hide');
	$('#app_body,#statusBar').html('');
	// luna_chat_window.hide_chat_window();
};

luna_app.show_response_message = function(response) {
	if (response.response_code == 1) {
		luna_app.show_success_message(response.response_message);
	}
	else {
		if (luna_datac && luna_datac.user_type_id > 1) { // WHY CHECK FOR DATAC ?
			if (response.hasOwnProperty('solution') && response.solution.length > 0) {

				response.response_message = luna_utils.replaceAll(response.response_message, '[[', '<span class="ErrReason">');
				response.response_message = luna_utils.replaceAll(response.response_message, ']]', '</span>');

				client_error.add_error("With Soln : " + response.response_message);
				luna_utils.open_error_modal_solution(response);
				return response.response_code;
			}
		}

		luna_app.show_error_message(response.response_message);
	}
	return response.response_code;
};



luna_app.statusBarUpdatedOn = 0;

luna_app.clear_statusBar = function() {
	var last_call_time = luna_app.statusBarUpdatedOn;
	luna_app.statusBarUpdatedOn = Date.now();
	var difference = luna_app.statusBarUpdatedOn - last_call_time;
	if (difference < 200) {
		return;
	}
	$('#statusBar').html('');
};

luna_app.show_success_message = function(message) {
	luna_app.update_statusBar(message, 'success_message');
	luna_app.statusBarUpdatedOn = Date.now();
};

luna_app.show_error_message = function(message) {
	luna_app.update_statusBar(message, 'error_message');
	luna_app.statusBarUpdatedOn = Date.now();
};

luna_app.show_information_message = function(message) {
	luna_app.update_statusBar(message, 'information_message');
	luna_app.statusBarUpdatedOn = Date.now();
};

luna_app.update_statusBar = function(message, css_class) {
	if (css_class == 'error_message') {

		message = luna_utils.replaceAll(message, '[[', '<span class="ErrReason">');
		message = luna_utils.replaceAll(message, ']]', '</span>');

	}
	if (css_class != 'success_message' && message != '') {
		if (typeof client_error != 'undefined') {
			client_error.add_error(message);
		}
	}
	$('#statusBar').html(message).removeClass().addClass(css_class);
};

luna_app.extend_session = function() {
	luna_ws.get_response({
		___ca : 10243407,
		data2send : 'k=' + Math.random(),
		success_function : function(response) {
			if (response.response_code == 1) {
				luna_app.seconds_remaining_in_session = response.seconds_remaining;
			}
			else {
				luna_app.show_error_message(response.response_message);
			}
		},
	});
};

luna_app.logoff = function() {
	luna_app.close_page();
	luna_ws.get_response({
		___ca : 10850389,
		data2send : '',
		success_function : function() {window.location.href = '/';}
	});
};

luna_app.hash_params = [];

luna_app.get_hash_param_value = function(paramName, defaultValue) {
	if (luna_app.hash_params.hasOwnProperty(paramName)) {
		return luna_app.hash_params[paramName];
	}
	return defaultValue;
};

luna_app.show_home_page = function(success_message, onload_function) {
	luna_app.success_message = success_message;
	onload_function = typeof onload_function !== 'undefined' ? onload_function : '';
	luna_app.onload_function = onload_function;
	luna_app.close_page();
	if (!luna_app.is_mobile_browser()) {
		$("#menu_search").focus();
	}
	window.location = "#___ca=home&_session_key_rid=" + Math.random();
};

luna_app.show_rmn_message = function() {
	var announcement = luna_app.announcement;
	if (announcement != '') {
		announcement = '<span id="announcement_in_erp_body" class="error_message">' + announcement + "</span><br><br>";
	}
	var footer = ' <br><br> Password recovery SMS (when requested) will be sent to your registered mobile number. <br><br> ' +
		'To update your registered mobile number, please contact Customer Care <br><br> ' +
		announcement +
		'<span style="font-weight: bold; font-size: 15px" id="typed_message_in_erp_body"></span><br><br><br>' +
		'<button class="btn btn-sm btn-success" onclick="luna_app.show_home_page()"><i class="fa fa-check"></i> OK</button>';
	if (luna_datac.reg_mob_num != '') {
		$("#app_body").html('Your registered mobile number is <b>' + luna_datac.reg_mob_num + '</b>. ' + footer);
	}
	else {
		$("#app_body").html('Your mobile number is <span class="error_message">not registered</span> in ' + luna_labels.app_name + '. ' + footer);
	}

	/*
    var typed = new Typed('#typed_message_in_erp_body', {
      strings: ['We are glad to introduce centralized Decagon Helpline number 99305 26000.' +
		'<br>Save this number on your phone.' +
		'<br>On this number, you can send us WhatsApp message.' +
		'<br>Or, you may call us on this number to get support / answers to your queries.' +
		'<br>Thank you.' +
		'<br> ' +
		'<br>आपको centralized Decagon Helpline नंबर 99305 26000 के बारे में बताते हुए, हमें खुशी महसूस हो रही है।' +
		'<br>इस नंबर को अपने फोन में सेव करें।' +
		'<br>इस नंबर पर आप हमें WhatsApp message भेज सकते हैं।' +
		'<br>या, आप इस नंबर पर कॉल करके सहायता / अपने सवालों के जवाब प्राप्त कर सकते हैं।' +
		'<br>धन्यवाद!'],
      typeSpeed: 10,
    });
	 */
};

luna_app.show_hide_export2excel_icon = function() {
	let disable_export_to_excel = $("#disable_export_to_excel").val();
	if (($("#sg_output:visible").length == 1 || $("#hot_container_div:visible").length == 1) && disable_export_to_excel != 1) {
		$("#export2excel_icon, #export2pdf_icon").show();
	}
	else {
		$("#export2excel_icon, #export2pdf_icon").hide();
	}
};

luna_app.show_hide_shortcut_icons = function() {
	let shortcuts = luna_app.keyboard_shortcuts;
	let visible_shortcut_element = '';
	let hidden_shortcut_element = '';
	let shortcut = '';
	let tr_element = '';
	let key_description = '';
	for (let x=0; x<shortcuts.length; x++) {
		shortcut = shortcuts[x].toLowerCase();
		visible_shortcut_element = $(".luna_shortcut_handler[luna_shortcut='" + shortcut + "']:visible");
		hidden_shortcut_element = $(".luna_hidden_shortcut_handler.luna_shortcut_handler[luna_shortcut='" + shortcut + "']");
		if (visible_shortcut_element.length == 0 && hidden_shortcut_element.length == 0) {
			tr_element = $("#keyboard_shortcut_wrapper table.ks_table tr:not(.excluded_ks)[luna_shortcut_helper_for='" + shortcut + "']");
			tr_element.addClass('disabled_ks');
			tr_element.find('td.key_description').html('');
		}
		else {
			tr_element = $("#keyboard_shortcut_wrapper table.ks_table tr[luna_shortcut_helper_for='" + shortcut + "']");
			tr_element.removeClass('disabled_ks');
			if (visible_shortcut_element.length == 0) {
				key_description = hidden_shortcut_element.attr('luna_shortcut_description');
				key_description = key_description == undefined ? hidden_shortcut_element.text() : key_description;
			}
			else {
				key_description = visible_shortcut_element.attr('luna_shortcut_description');
				key_description = key_description == undefined ? visible_shortcut_element.text() : key_description;
			}

			tr_element.find('td.key_description').html(key_description);
		}
	}
};

luna_app.mediaStream = '';

luna_app.stop_mediaStream = function() {
	if (luna_app.mediaStream !== '' && luna_app.mediaStream !== undefined) {
		let media_tracks = luna_app.mediaStream.getTracks();
		media_tracks.forEach(function(stream) {
			stream.stop();
		});
		luna_app.mediaStream = '';
	}
};

luna_app.go_to_dashboard = function() {
	luna_datac.show_dashboard = false;
	if (luna_datac.dashboard_sections_count > 0 && luna_datac.show_dashboard_automatically == 1) {
		luna_app.navigate_to(20631258, '', '');
	}
};

luna_app.hashchange = function() {
	luna_app.close_page();
	luna_hot.destroy();
	luna_app.stop_mediaStream();
	// luna_chat_window.hide_chat_window();
	$("#__ng_Modal").modal('hide');
	$("#__ng_Modal_body").html('');

	$("div.popover.bs-popover-auto.show").remove(); // removes the visible popovers when changing hash

	var hash = window.location.hash.substr(1);
	if (hash === '') {
		luna_app.show_rmn_message();
		luna_app.go_to_dashboard();
		return;
	}

	$("#menuBar a").removeClass('active_menu_css');

	luna_app.hash_params = hash.split('&').reduce(function (result, item) {
		var parts = item.split('=');
		result[parts[0]] = parts[1];
		return result;
	}, {});
	var ___ca = luna_app.get_hash_param_value('___ca', 'home');
	$("#body").attr('___ca', ___ca).removeClass('form_is_pinned');

	window.scrollTo(0, 0); // scrolling the window position to 0 left and 0 top

	if (___ca != 'home') {
		luna_app.minmize_favorites_div();

		luna_app.load_while_showing_busy_ui('app_body', luna_cf["f" + ___ca]);
		let found_menu = luna_utils.get_match_JSON_Array(luna_app.menu_links_array, "HYPERLINK", hash);
		if (found_menu) {
			$("#menuBar #MENU_FOLDER_ID___" + found_menu.MENU_FOLDER_ID).addClass('active_menu_css');
			$("#menuBar #MENU_LINK_ID___" + found_menu.MENU_LINK_ID).addClass('active_menu_css');
		}
	}
	else {
		if (luna_app.success_message) {
			luna_app.show_success_message(luna_app.success_message);
		}
		luna_app.success_message = '';

		if (luna_app.onload_function !== '') {
			luna_app.onload_function();
		}
		luna_app.onload_function = '';

		if (luna_datac.show_dashboard) {
			luna_app.go_to_dashboard();
		}

		luna_app.extend_favorites_div();

		// luna_app.load_while_showing_busy_ui('app_body', luna_cf["f20912386"]); // home page favourites
	}
};

luna_app.add_menu_info_popover = function() {
	let menu_link_id = luna_app.get_hash_param_value('___MLI', 0);

	let menu_records = luna_utils.filter_JSON_Array(luna_datac.sys_menu_item_roles, 'menu_link_id', menu_link_id);
	if (menu_records.length == 0) {
		return;
	}

	var menu_info_icon_div = '<a tabindex="0" class="menu_info_icon_div" id="menu_link_info_icon_div"><i class="fa fa-question" title="Page Info"></i></a>';

	if (!luna_utils.is_sg_page() && !luna_utils.is_hot2_page()) {
		let container_id = '';
		if ($("#page_heading0").length > 0) {
			container_id = 'page_heading0';
		}
		if ($("#page_heading").length > 0) {
			container_id = 'page_heading';
		}
		if ($("#ob_page_heading").length > 0) {
			container_id = 'ob_page_heading';
		}
		if (container_id != '') {
			$(menu_info_icon_div).insertAfter("#" + container_id);
			$("#" + container_id).addClass('d-inline-block mb-3');
		}
	}
	else {
		$("#menu_link_info_icon_container_td").html(menu_info_icon_div);
	}

	$("#menu_link_info_icon_div").popover({
		html: true,
		sanitize: false,
		customClass: 'menu_link_info_icon_div_popover',
		placement: "auto",
		trigger: 'focus',
		content: luna_app.get_menu_link_role_names,
	});
};

luna_app.load_while_showing_busy_ui = function(id_of_target_element, url_to_load) {
	luna_app.showBusyUI(true);
	$("#" + id_of_target_element).load(url_to_load, function() {
		if (luna_app.success_message) {
			luna_app.show_success_message(luna_app.success_message);
		}
		luna_app.success_message = '';
		luna_app.showBusyUI(false);

		if (luna_app.onload_function !== '') {
			luna_app.onload_function();
		}
		luna_app.onload_function = '';

		luna_app.add_menu_info_popover();
	});
};


luna_app.lockCount = 0;
luna_app.ignoreNextOneCallTo_scrollToTop = false;

luna_app.showBusyUI = function(boolVal, scrollToTopWhenNotBusy) {
	if (boolVal) {
		luna_app.lockCount++;
		if (luna_app.lockCount > 1) {
			// Busy UI already being shown
			return;
		}
		setTimeout(luna_app.showBusyUI1(true), 5);
	}
	else {
		luna_app.lockCount--;
		luna_app.lockCount = Math.max(0, luna_app.lockCount);
		if (luna_app.lockCount === 0) {
			setTimeout(luna_app.showBusyUI1(false, scrollToTopWhenNotBusy), 50);
		}
	}
};

luna_app.showBusyUI1 = function(boolVal, scrollToTopWhenNotBusy) {

	if (boolVal) {
		$('#processing_gif').show();
		$('html').addClass('waitCursor');
	}
	else {
		$('#processing_gif').hide();
		$('html').removeClass('waitCursor');
		scrollToTopWhenNotBusy = typeof scrollToTopWhenNotBusy !== 'undefined' ? scrollToTopWhenNotBusy : true;
		if (scrollToTopWhenNotBusy) {
			if (luna_app.ignoreNextOneCallTo_scrollToTop) {
				luna_app.ignoreNextOneCallTo_scrollToTop = false;
			}
			else {
				// $("#body").scrollintoview(0);
			}
		}
	}
};

luna_app.navigate_to = function(___ca, success_message, onload_function) {
	luna_app.success_message = success_message;
	onload_function = typeof onload_function !== 'undefined' ? onload_function : '';
	luna_app.onload_function = onload_function;
	window.location = '/#___ca=' + ___ca + "&_session_key_rid=" + Math.random();
};

luna_app.navigate_to_hashurl = function(hashurl, success_message, new_tab, onload_function) {
	hashurl = '/' + hashurl + "&_session_key_rid=" + Math.random();
	luna_app.success_message = success_message;
	onload_function = typeof onload_function !== 'undefined' ? onload_function : '';
	luna_app.onload_function = onload_function;
	var done = false;
	if (new_tab) {
		var win = window.open(hashurl, '_blank');
		if (win) {
			win.focus();
			done = true;
		}
	}
	if (!done) {
		window.location = hashurl;
	}
};

luna_app.customer_support_info = function() {
	$("#cs_customer_id2").html(luna_datac.client_id);
	$("#cs_customer_id").html(luna_datac.full_client_account_number);
	$("#cs_login_id").html(luna_datac.login_id);
	$("#cs_reg_mob").html(luna_datac.reg_mob_num);
	$("#cs_reg_email").html(luna_datac.reg_email_id);
	$("#cs_ran5").html(luna_datac.ran5);
	if (luna_datac.fee_pg_domain != '') {
		const fee_pg_domain = 'https://' + luna_datac.fee_pg_domain;
		$("#home_page_fee_pg_domain").html('<a target="_blank" href="' + fee_pg_domain + '">' + fee_pg_domain + '</a>');
	}
	if (luna_datac.client_LOGO_PNG_FILE != '') {
		$('#home_page_client_LOGO_PNG_FILE').html('<a target="_blank" href="' + luna_ws.WEBSERVICE_HOST + '/' + luna_datac.client_LOGO_PNG_FILE + '">View</a>');
	}
	else {
		$("#home_page_client_LOGO_PNG_FILE").closest('tr').remove();
	}
};

luna_app.success_message = '';
luna_app.onload_function = '';

luna_app.capture_luna_mev = function($field) {
	if ($field.is(':checkbox')) {
		$field.attr('luna_mev', $field.prop("checked"));
		$field.closest('td').removeClass('updated_by_erp');
	}
	else {
		$field.attr('luna_mev', $field.val());
		$field.removeClass('updated_by_erp');
	}
};

luna_app.capture_luna_mev_of_children = function(selector) {
	$(selector).each(function() {
		// console.log($(this));
		luna_app.capture_luna_mev($(this));
	});
};

$(document).on('change input', 'input.highlight_if_updated_by_erp', function () {
	luna_app.capture_luna_mev($(this));
});

luna_app.highlight_if_updated_by_erp = function() {
	$(".highlight_if_updated_by_erp").each(function() {
		let $field = $(this);
		let val = $field.val();
		if ($field.is(':checkbox')) {
			val = $field.prop("checked");
		}
		val = "" + val;
		let luna_mev = $field.attr('luna_mev');
		if (typeof luna_mev == 'undefined') {
			luna_mev = val;
		}
		if (val != luna_mev) {
			/*
			if ('BALANCE_3753_1' == $field.attr('id')) {
				console.log(val);
				console.log(luna_mev);
				console.log($field.attr('id') + ' ' + val + " " + luna_mev);
			}
			 */
			if ($field.is(':checkbox')) {
				$field.closest('td').addClass('updated_by_erp');
			}
			else {
				$field.addClass('updated_by_erp');
			}
		}
		else {
			if ($field.is(':checkbox')) {
				$field.closest('td').removeClass('updated_by_erp');
			}
			else {
				$field.removeClass('updated_by_erp');
			}
		}
	});
};








window.onhashchange = luna_app.hashchange;


// $(document).on('click', luna_app.close_menu); // this is not needed

$(document).on('click', 'a.___ca', function (event) {
	event.preventDefault();
	var href = $(this).prop('href');
	var hash = '';
	var insertHash = '';
	if (href.indexOf('#') > -1) {
		hash = href.split("#")[1];
	}
	else {
		insertHash = '#';
	}
	var append = '';
	if (hash === '') {
		append = '___ca=home';
	}
	window.location = href + insertHash + append + "&_session_key_rid=" + Math.random();
});

// if pressed alt+s from inside iframe of my website - CMS
window.addEventListener('message', function(event) {
	if (event && event.data && event.data.identifier == 'called_from_inside_iframe') { // cms/editor_ifram.html sends this data
		$("#HTML_CONTENT").val(event.data.message);
		luna_cms.save_content(true);
	}
});

luna_app.is_vertical_scrollbar_visible = function() {
	return (document.documentElement.scrollHeight - 60) > Math.ceil(visualViewport.height); // 60px because of 5 br added
};

luna_app.scrollbar_reached_bottom_of_page = function() {
	return (window.scrollY + Math.ceil(visualViewport.height)) > (document.documentElement.scrollHeight - 60);
};

luna_app.manage_arrow_anchors = function() {
	let CA_ID = luna_utils.get_param_value('___ca', 0);
	let is_hot3k_and_object_browser = luna_utils.is_hot_3k() || CA_ID == '20120723'; // object browser (dashboard)

	let is_vertical_scrollbar_visible = luna_app.is_vertical_scrollbar_visible();

	if (is_vertical_scrollbar_visible) {
		$("#scroll_to_top__bottom a.arrow_anchor").css('visibility', 'visible');

		let scroll_amount = window.scrollY;
		if (scroll_amount == 0) {
			$("#scroll_to_top_anchor").css('visibility', 'hidden');
		}
		else {
			if (luna_app.scrollbar_reached_bottom_of_page()) {
				$("#scroll_to_bottom_anchor").css('visibility', 'hidden');
			}
		}

		if (!is_hot3k_and_object_browser) {
			let outerHeight = $("#hot_buttons_div").outerHeight();
			$("#hot_buttons_div").removeClass('window_scroll_sticky_left_element').addClass('hot_sticky_footer_class').css('left', '');
			// below code is to make sure scroll does not flicker when button position is fixed
			$("#hot_buttons_height_manager").css('height', outerHeight + 'px');
		}
	}
	else {
		$("#scroll_to_top__bottom a.arrow_anchor").css('visibility', 'hidden');

		if (!is_hot3k_and_object_browser) {
			$("#hot_buttons_div").addClass('window_scroll_sticky_left_element').removeClass('hot_sticky_footer_class');
			// below code is to make sure scroll does not flicker when button position is not fixed
			$("#hot_buttons_height_manager").css('height', '');
		}
	}
};

luna_app.spin_date = function(input_element, increase_value) {
	let pos = input_element.selectionStart;

	let input_value = $(input_element).val();
	input_value = $.trim(input_value);
	input_value = input_value.split('/');

	if (input_value.length == 3) {
		let value_changed = 0;
		let date_index = -1;

		if (pos == 0 || pos == 1 || pos == 2) { // cursor position at date
			date_index = 0;
			value_changed = input_value[date_index];
		}
		else if (pos == 3 || pos == 4 || pos == 5) { // cursor position at month
			date_index = 1;
			value_changed = input_value[date_index];
		}
		else { // cursor position at year
			date_index = 2;
			value_changed = input_value[date_index];
		}

		let is_number = !isNaN(parseFloat(value_changed)) && isFinite(value_changed);
		if (is_number) {
			value_changed = 1 * value_changed;

			if (increase_value) {
				value_changed++;
			}
			else {
				value_changed--;
			}

			value_changed = Math.max(value_changed, 1);

			if (date_index == 0) { // cursor position at date
				let total_number_of_days = luna_d.get_total_days_of_month(input_value[2], input_value[1]);
				value_changed = Math.min(value_changed, total_number_of_days);
			}
			else if (date_index == 1) { // cursor position at month
				value_changed = Math.min(value_changed, 12);
			}
			else if (date_index == 2) { // cursor position at year
				value_changed = Math.max(value_changed, 1950);
				value_changed = Math.min(value_changed, 2050);
			}

			value_changed = value_changed.toString();
			value_changed = value_changed.length == 1 ? '0' + value_changed : value_changed;

			input_value[date_index] = value_changed;
			input_value = input_value.join("/");

			$(input_element).val(input_value);

			input_element.setSelectionRange(pos, pos);
		}
	}
};

luna_app.spin_number = function(input_element, increase_value) {
	let pos = input_element.selectionStart;

	let value = $(input_element).val();
	value = $.trim(value);

	let is_number = !isNaN(parseFloat(value)) && isFinite(value);
	if (is_number) {
		value = 1 * value;
		if (increase_value) {
			value++;
		}
		else {
			value--;
		}

		$(input_element).val(value);

		input_element.setSelectionRange(pos, pos);
	}
};

$(function() {
	luna_utils.register_main_listeners();

	$(window).scroll(function() {
		luna_app.manage_arrow_anchors();
		luna_app.make_favbar_position_relative_if_not_pinned();
		luna_tf.update_z_index_of_filter_row_while_scrolling();
    });

	$(document).bind('click change input', function (e) {
		if (luna_app.seconds_remaining_in_session <= luna_app.show_session_timer_during_last_n_seconds) {
			luna_app.extend_session();
		}
	});

	document.onkeydown = function() {
		if ($('html').hasClass('waitCursor')) {
			return false;
		}
	};

	$(document).on('keydown', 'select', function(e) {
		let keyCode = e.keyCode || e.which;
		if (keyCode == 13) {
			if (luna_utils.is_sg_page()) {
				luna_sg.fetch_and_show_report();
			}
			else if (luna_utils.is_hot2_page()) {
				luna_hot2.get_hot_data();
			}
		}
	});
	$(document).on('keydown', 'input.lunaspinner', function(e) {
		let keyCode = e.keyCode || e.which;
        let arrow_keys = {up: 38, down: 40};
		if (keyCode != arrow_keys.up && keyCode != arrow_keys.down) {
			return;
		}

		let auto_validate_as = $(this).attr('auto_validate_as');
		if (auto_validate_as == 'date') {
			luna_app.spin_date(this, keyCode == arrow_keys.up);
		}
		else {
			luna_app.spin_number(this, keyCode == arrow_keys.up);
		}

		return false;
	});
	$(document).on('change keydown', function (e) {
		if (!e.ctrlKey) {
			if (e.target.id != "sg_output_tbody") { // needs to be checked, but for now kept it
				luna_app.clear_statusBar();
			}
		}
		let keyCode = e.keyCode || e.which;
		if (keyCode == 35 || keyCode == 36) {
			let target = $( e.target );
			if (!target.is("input") && !target.is("textarea") && !target.is("select")) {
				if (luna_hot.hot != '' && typeof luna_hot.hot.getSelected() != 'undefined') { // if HOT and current selection is a cell - do not scroll
					return;
				}
				if (keyCode == 35) { // End key = 35
					$('#scroll_to_bottom_anchor:visible').click();
				}
				else if (keyCode == 36) { // Home key = 36
					$('#scroll_to_top_anchor:visible').click();
				}
			}
		}
		// ##TODO##    ss3_ns.session.es_heartbeat = true;
	});
	$(document).on('click', 'button', function (e) {
		luna_app.clear_statusBar();
	});
	$(document).on('focus', 'input', function(){
		$(this).attr('autocomplete', 'off');
	});

	luna_selection.init();

});

luna_app.set_favorite_menu_items = function() {
	luna_app.add_favorite_menu_items_buttons();
	luna_app.add_favorite_menu_items_vertical_bar();
};

luna_app.remove_fav_bar = function() {
	$("#favourite_buttons_container").remove();
	$(window).resize(); // trigger resize so that root variables can be updated

    if (luna_utils.is_sg_page()) {
        luna_sg.adjust_top_px_domino();
    }
};

luna_app.add_favorite_menu_items_buttons = function() {
	let desktop_favourites = luna_datac.desktop_favourites;

	if (desktop_favourites.length > 0) {
		$("#favourite_buttons_container").html('<div id="fav_icon_container_div"><i id="remove_fav_icon" class="fa fa-times" onclick="luna_app.remove_fav_bar()" title="Remove Favourites"></i><i id="pin_icon" class="fa fa-thumb-tack" onclick="luna_app.make_favbar_sticky()" title="Pin"></i><i class="fa fa-cog" id="favorites_settings_icon" onclick="luna_app.navigate_to_hashurl(\'#___ca=20068088&r_id=10455354&___MLI=742\')" title="Configure Favourites"></i></div>').show();
		let hyperlink = '';
		let menu_path = '';

		let item_html = '';

		for (let x=0; x<6; x++) {
			if (desktop_favourites[x]) {
				item_html = '';

				menu_path = desktop_favourites[x].menu_path;
				hyperlink = desktop_favourites[x].hyperlink;

				hyperlink += '&___MLI=' + desktop_favourites[x].menu_link_id;

				item_html += '<a class="___ca" href="' + hyperlink + '" title="' + menu_path + '"><button class="btn btn-sm ml-2 mr-2"><div class="item">' + desktop_favourites[x].menu_label + '</div></button></a>';

				$("#favourite_buttons_container").append(item_html);
			}
		}

		luna_app.apply_stored_localstorage_setttings_to_pin_favbar (); // calling it to apply the setting saved in localstorage

	}
	else {
		$("#favourite_buttons_container").html('').hide();
	}
};

luna_app.apply_stored_localstorage_setttings_to_pin_favbar = function() {
	let favBarPinned = localStorage.favBarPinned;
	if (typeof favBarPinned == 'undefined' || favBarPinned == '1') {
		$("#pin_icon").addClass('pinned');
		$("#favourite_buttons_container").addClass('make_it_stick');
	}
};

luna_app.make_favbar_sticky = function() {
	let favBarPinned = localStorage.favBarPinned;
	if (typeof favBarPinned != 'undefined' && favBarPinned == '0') {
		localStorage.setItem('favBarPinned', "1");

		$("#pin_icon").addClass('pinned');
		$("#favourite_buttons_container").addClass('make_it_stick');

	}
	else {
		localStorage.setItem('favBarPinned', "0");

		$("#pin_icon").removeClass('pinned');
		$("#favourite_buttons_container").removeClass('make_it_stick');
		$("#favourite_buttons_container").css('top', '');

		luna_app.make_favbar_position_relative_if_not_pinned();
	}

	// luna_app.update_root_top_offset_css_variable();
	$(window).resize(); // trigger resize so that root variables can be updated
};

luna_app.make_favbar_position_relative_if_not_pinned = function() {
	if ($("#favourite_buttons_container").hasClass('make_it_stick')) {
		return;
	}

	let menu_bar_height = getComputedStyle($(":root")[0]).getPropertyValue('--menu_bar_height').replace('px', '') * 1;
	let fav_bar_offset_top = menu_bar_height + $("#favourite_buttons_container").outerHeight();

	let scrollTop = document.documentElement.scrollTop;

	let scrolled_portion = scrollTop + menu_bar_height;

	if (scrollTop > 0 && scrolled_portion >= fav_bar_offset_top) {
		$("#favourite_buttons_container").removeClass('pos_fixed_at_top');
	}
	else {
		$("#favourite_buttons_container").addClass('pos_fixed_at_top');
	}

	luna_app.update_root_top_offset_css_variable();
};

luna_app.add_favorite_menu_items_vertical_bar = function() {
	$(":root")[0].style.setProperty('--favourites_item_bar_width', '0px');
	$(":root")[0].style.setProperty('--vertical_bar_left_offset', 0);

	return;
	// it is being returned because latter is not of use as of now

	let desktop_favourites = luna_datac.desktop_favourites;
	if (desktop_favourites.length > 0) {

		$("#favorite_menu_items_div_container").show();

		$("#favorite_menu_items_div").html('');
		let hyperlink = '';
		let menu_path = '';

		let item_html = '';

		let label_array = [];
		let parent_menu_label = '';

		for (let x=0; x<desktop_favourites.length; x++) {
			item_html = '';

			parent_menu_label = desktop_favourites[x].parent_menu_label;
			if (label_array.indexOf(parent_menu_label) == -1) {
				label_array.push(parent_menu_label);

				item_html = '<div class="parent_label">' + parent_menu_label.toUpperCase() + '</div>';
			}

			menu_path = desktop_favourites[x].menu_path;
			hyperlink = desktop_favourites[x].hyperlink;

			item_html += '<a class="___ca" href="' + hyperlink + '" title="' + menu_path + '"><div class="item">' + desktop_favourites[x].menu_label + '</div></a>';

			$("#favorite_menu_items_div").append(item_html);
		}

		$("#app_body_container").css('max-width', 'calc(100% - ' + luna_tf.get_favorite_menu_items_bar_width(false) + ')');
	}
	else {
		$("#favorite_menu_items_div_container").hide();
		$("#app_body_container").css('max-width', '');
	}
};

luna_app.favorites_scoll_timer = -1;

luna_app.extend_favorites_div = function() {
	luna_app.favorites_scoll_timer = window.setTimeout(function() {
		$("#favorite_menu_items_inner_container").addClass('is_full_width').css('width', '300px');
	}, 500);
};

luna_app.minmize_favorites_div = function() {
	let ___ca = luna_app.get_hash_param_value('___ca', 'home');
	if (___ca != 'home') {
		$("#favorite_menu_items_inner_container").removeClass('is_full_width').css('width', luna_tf.get_favorite_menu_items_bar_width(false));
	}
	clearTimeout(luna_app.favorites_scoll_timer);
};

luna_app.get_menu_link_role_names = function() { // gets called everytime popover gets clicked
	let menu_link_id = luna_app.get_hash_param_value('___MLI', 0);

	if (menu_link_id > 0) {
		let menu_records = luna_utils.filter_JSON_Array(luna_datac.sys_menu_item_roles, 'menu_link_id', menu_link_id);

		if (menu_records.length == 1) {
			if (menu_records[0].priv_name == '') { // No priv assigned to this menu link id
				return 'No Role is required to access this page'; // change the message accordingly please.
			}
		}

		let title = "Role required to access this page:";

		if (menu_records.length > 1) {
			title = "Role(s) required to access this page [ANY ONE]:";
		}

		let dom_html = '<div> \
				<div class="mb-2">' + title + '</div> \
			<ul class="mb-0">';

		for (let x=0; x<menu_records.length; x++) {
			dom_html += '<li class="mb-1">' + menu_records[x].role_name +  '</li>';
		}

		let role_ids = luna_utils.array_column(menu_records, 'role_id', true);
		let assigned_roles_link = "#___ca=20068088&r_id=10499018&ROLE_ID=" + role_ids.join() + "&CLIENT_ID=" + luna_datac.client_id;

		dom_html += '</ul>';

		if (luna_core.has_privilege(3002)) {

			dom_html += '<div class="mt-2"><a href="' + assigned_roles_link + '" target="_blank">View Assigned Roles</a></div>';

		}

		dom_html += '</div>';

		return dom_html;
	}
};

luna_app.ng_modal_html_code = `<div id="__ng_Modal" class="modal" tabindex="-1" class="page-container" style="z-index: 99999;">
		<div class="modal-dialog modal-xl" id="__ng_Modal_dialog" style="display: block;">
			<div class="modal-content draggable ui-widget-content" id="__ng_Modal_content_div">
				<div class="modal-header" style="cursor: move" id="__ng_Modal_header">
					<h6 class="modal-title" id="__ng_Modal_title">Information</h6>
					<button type="button" class="btn-close close" data-bs-dismiss="modal" aria-hidden="true"></button>
				</div>
				<div class="modal-body" id="__ng_Modal_body">

				</div>
				<div class="modal-footer justify-content-start" id="__ng_Modal_footer">
					<button type="button" id="__ng_close_btn" class="btn btn-sm btn-info modal_close_btn" data-bs-dismiss="modal"><i class="fa fa-times mr-1"></i> <span id="__ng_close_btn_label">Close</span></button>
				</div>
			</div>
		</div>
	</div>`;

luna_app.resgiter_ng_modal_event_listener = function() {
	$( "#__ng_Modal_content_div" ).draggable({handle: "#__ng_Modal_header"});

	$("#__ng_Modal").on('show.bs.modal', function() {
		$("#__ng_Modal_content_div").animate({scrollTop: '0'}, 0);

		let menu_bar_height = $("#menuBarContainer").outerHeight() + 5;
		$("#__ng_Modal_dialog").css({
			'margin-top': menu_bar_height + 'px',
			'margin-bottom': '0px'
		});

		$("#__ng_Modal_content_div").css({
			"max-height": (visualViewport.height - menu_bar_height - 10) + 'px',
			"overflow-y": "overlay"
		});

		$(document.documentElement).addClass('model_open'); // this is to hide the scrollbar when model is open
	});

	$("#__ng_Modal").on('hidden.bs.modal', function() {
		$("#__ng_Modal_header").show();
		$("#__ng_close_btn_label").html('Close');
		$("#__ng_close_btn").removeClass().addClass('btn btn-sm btn-info modal_close_btn');
		$("#__ng_Modal_content_div").css({ // to reassert the position of the div back to 0
			'left': 'auto',
			'top': 'auto',
			'width': '',
			"max-height": '',
			"overflow-y": ''
		});
		$("#__ng_Modal_dialog").removeClass().addClass('modal-dialog modal-xl').css('display', 'block');
		$("#__ng_Modal_footer").removeClass().addClass('modal-footer justify-content-start');
		$("#__ng_Modal_footer button:not('.modal_close_btn')").remove();
		if ($("#__ng_Modal_body .always_visible_modal").length == 0) {
			$("#__ng_Modal_body").html('');
		}
		$(document.documentElement).removeClass('model_open'); // undo what was done while showing modal
	});
};