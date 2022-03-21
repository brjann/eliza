import { BFormFile, BFormGroup } from 'bootstrap-vue';
import { ReportResult } from '../other/exposureReport';
import { Report } from '../other/report';

type Data = {
	error: String,
	report?: Report,
	loading: Boolean,
};

const template = /*html*/`
	<div class="container mt-5 report-page">
		<div class="card">
			<div>
				<h1>Eliza Rapportverktyg</h1>
				<b-form-file
					class="mt-4"
					ref="file-input"
					@change="onFileSelect"
					placeholder="Välj fil eller dra och släpp..."
					browse-text="Välj fil"
				></b-form-file>
				<div class="mt-4">
					<span class="c-grey-medium">Notera: Visar enbart statistik för tillgänglig data i filen (användare som ej använt övningar är inte med)</span>
				</div>
				<div
					v-if="error"
					class="invalid-input p-4 mt-4"
				>
					<h3>Fel i fil</h3>
					<span style="white-space: pre-wrap;">{{ error }}</span>
				</div>

				<!-- Spinner -->
				<div class="mt-5" v-if="loading">
					<center><i class="fa fa-spinner fa-spin c-orange-medium" style="font-size: 10rem;"></i></center>
				</div>

				<!-- Results -->
				<div class="mt-5" v-if="reportResultTotal || reportResultAvg">
					<hr />

					<h2 class="mt-5">Exponering</h2>

					<div class="mt-4">
						<button class="btn btn-primary w-100" @click="onDownload"><i class="fa fa-download mr-3" aria-hidden="true"></i>Ladda ner csv</button>
					</div>

					<table class="results-table mt-5">
						<tr>
							<td>Antal användare</td>
							<td>{{userCount}}</td>
						</tr>
					</table>

					<div class="mt-4" v-if="reportResultTotal">
						<h3>Totalt</h3>
						<table class="results-table">
							<tr>
								<td>Valda situationer</td>
								<td>{{reportResultTotal.pickedSituations}}</td>
							</tr>
							<tr>
								<td>Planerade exponeringar</td>
								<td>{{reportResultTotal.plannedExposures}}</td>
							</tr>
							<tr>
								<td>Utförda exponeringar</td>
								<td>{{reportResultTotal.performedExposures}}</td>
							</tr>
							<tr>
								<td>Utvärderade exponeringar</td>
								<td>{{reportResultTotal.reviewedExposures}}</td>
							</tr>
						</table>
					</div>

					<div class="mt-4" v-if="reportResultAvg">
						<h3>Snitt per användare</h3>
						<table class="results-table">
							<tr>
								<td>Valda situationer</td>
								<td>{{roundAndPad(reportResultAvg.pickedSituations)}}</td>
							</tr>
							<tr>
								<td>Planerade exponeringar</td>
								<td>{{roundAndPad(reportResultAvg.plannedExposures)}}</td>
							</tr>
							<tr>
								<td>Utförda exponeringar</td>
								<td>{{roundAndPad(reportResultAvg.performedExposures)}}</td>
							</tr>
							<tr>
								<td>Utvärderade exponeringar</td>
								<td>{{roundAndPad(reportResultAvg.reviewedExposures)}}</td>
							</tr>
						</table>
					</div>
				</div>
			</div>
		</div>
	</div>`;

const data: Data = {
	error: '',
	report: undefined,
	loading: false,
};

async function mounted() {
}

const instance = {
	components: {
		BFormFile,
		BFormGroup,
	},
	template,
	data: () => data,
	mounted,
	methods: {
		async onFileSelect(ev: Event) {
			console.time('Load file');

			const that = this as unknown as Data;
			const target = ev.target as HTMLInputElement;
			const file = target?.files?.[0];

			that.loading = true;
			that.error = '';
			that.report = undefined;

			if (!file) {
				that.error = 'Hittade inte filen'
				that.loading = false;
				return;
			}

			try {
				that.report = await Report.fromJsonFile(file);
			} catch (_err) {
				const err = _err as Error;
				that.error = err.message + '\n' + err.stack;
			} finally {
				that.loading = false;
				console.timeEnd('Load file');
			}
		},
		roundAndPad(value: number, nofDecimals: number = 1): string {
			const scalar = 10 * nofDecimals;
			const rounded = Math.round(value * scalar) / scalar;
			const padded = rounded.toFixed(nofDecimals);

			return padded;
		},
		onDownload() {
			const that = this as unknown as Data;
			// TODO: Use new standard? Only supported in Chrome and Edge atm.
			// https://web.dev/browser-fs-access/
			// In that case, stream to download file when processing input

			const exposureCsv = that.report?.getExposureReport().getUserStatsCsvString();
			if (exposureCsv) {
				const jsonBlob = new Blob([exposureCsv], { type: 'text/csv' });
				const blobLink = window.URL.createObjectURL(jsonBlob);

				const a = document.createElement('a');
				a.style.display = 'none';
				a.href = blobLink;
				a.download = 'eliza_exponering_rapport.csv';
				document.body.appendChild(a);

				a.click();

				window.URL.revokeObjectURL(blobLink);
			}
		}
	},
	computed: {
		reportResultTotal(): ReportResult | undefined {
			const that = this as unknown as Data;

			return that.report?.getExposureReport().total()
		},
		reportResultAvg(): ReportResult | undefined {
			const that = this as unknown as Data;

			return that.report?.getExposureReport().totalAvgPerUser();
		},
		userCount(): number | undefined {
			const that = this as unknown as Data;

			return that.report?.getExposureReport().userCount();
		}
	}
};

export default instance;
